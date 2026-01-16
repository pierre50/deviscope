-- Fonction pour ajouter des crédits (achat, bonus, etc.)
-- Cette fonction met à jour le profil ET crée une ligne dans l'historique
CREATE OR REPLACE FUNCTION add_credits(
  p_user_id UUID, 
  p_amount INTEGER, 
  p_description TEXT, 
  p_type TEXT DEFAULT 'purchase'
)
RETURNS void AS $$
BEGIN
  -- 1. Mise à jour du solde dans la table profiles
  UPDATE profiles 
  SET credits_balance = COALESCE(credits_balance, 0) + p_amount
  WHERE id = p_user_id;

  -- 2. Création de la trace dans l'historique
  INSERT INTO credit_transactions (
    profile_id, 
    amount, 
    type, 
    description, 
    created_at
  )
  VALUES (
    p_user_id, 
    p_amount, 
    p_type, 
    p_description, 
    now()
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Note : SECURITY DEFINER permet à la fonction de s'exécuter avec les privilèges admin,
-- ce qui est nécessaire pour modifier les profiles même si l'utilisateur a des restrictions RLS.