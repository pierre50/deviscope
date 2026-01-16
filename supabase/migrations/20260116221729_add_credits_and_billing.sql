-- 1. Ajouter les colonnes à la table profiles
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS credits_balance INTEGER DEFAULT 50,
ADD COLUMN IF NOT EXISTS plan_type TEXT DEFAULT 'free',
ADD COLUMN IF NOT EXISTS stripe_customer_id TEXT,
ADD COLUMN IF NOT EXISTS subscription_status TEXT DEFAULT 'inactive';

-- 2. Créer la table des transactions pour l'historique
CREATE TABLE IF NOT EXISTS credit_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  amount INTEGER NOT NULL, 
  type TEXT NOT NULL, -- 'usage', 'purchase', 'bonus', 'reset'
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Activer la RLS sur les transactions (Lecture seule pour l'utilisateur)
ALTER TABLE credit_transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their own transactions" ON credit_transactions
  FOR SELECT USING (auth.uid() = profile_id);

-- 4. Fonction RPC pour déduire les crédits de manière sécurisée (Atomique)
CREATE OR REPLACE FUNCTION deduct_credits(p_user_id UUID, p_amount INTEGER, p_description TEXT)
RETURNS void AS $$
BEGIN
  -- Vérifier si l'utilisateur a assez de crédits
  IF (SELECT credits_balance FROM profiles WHERE id = p_user_id) < p_amount THEN
    RAISE EXCEPTION 'Crédits insuffisants';
  END IF;

  -- Déduire les crédits
  UPDATE profiles 
  SET credits_balance = credits_balance - p_amount
  WHERE id = p_user_id;

  -- Enregistrer la transaction
  INSERT INTO credit_transactions (profile_id, amount, type, description)
  VALUES (p_user_id, -p_amount, 'usage', p_description);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;