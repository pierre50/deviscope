-- Add UNIQUE constraint to stripe_customer_id
ALTER TABLE profiles
ADD CONSTRAINT unique_stripe_customer_id UNIQUE(stripe_customer_id);