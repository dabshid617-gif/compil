-- Fix search_path security warnings by recreating functions with CASCADE

-- Drop triggers first
DROP TRIGGER IF EXISTS update_categories_updated_at ON public.categories CASCADE;
DROP TRIGGER IF EXISTS update_products_updated_at ON public.products CASCADE;
DROP TRIGGER IF EXISTS update_product_variants_updated_at ON public.product_variants CASCADE;
DROP TRIGGER IF EXISTS update_customers_updated_at ON public.customers CASCADE;
DROP TRIGGER IF EXISTS update_stock_after_order ON public.order_items CASCADE;

-- Drop functions
DROP FUNCTION IF EXISTS public.update_updated_at_column() CASCADE;
DROP FUNCTION IF EXISTS public.generate_order_number() CASCADE;
DROP FUNCTION IF EXISTS public.update_product_stock() CASCADE;

-- Recreate update_updated_at_column function with search_path
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER 
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- Recreate generate_order_number function with search_path
CREATE OR REPLACE FUNCTION public.generate_order_number()
RETURNS TEXT
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
DECLARE
  new_number TEXT;
BEGIN
  SELECT 'ORD-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-' || LPAD(NEXTVAL('order_sequence')::TEXT, 5, '0') INTO new_number;
  RETURN new_number;
END;
$$;

-- Recreate update_product_stock function with search_path
CREATE OR REPLACE FUNCTION public.update_product_stock()
RETURNS TRIGGER
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.product_variant_id IS NOT NULL THEN
    UPDATE public.product_variants
    SET stock = stock - NEW.quantity
    WHERE id = NEW.product_variant_id;
  ELSE
    UPDATE public.products
    SET stock = stock - NEW.quantity
    WHERE id = NEW.product_id;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Recreate triggers
CREATE TRIGGER update_categories_updated_at BEFORE UPDATE ON public.categories
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_product_variants_updated_at BEFORE UPDATE ON public.product_variants
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_customers_updated_at BEFORE UPDATE ON public.customers
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_stock_after_order AFTER INSERT ON public.order_items
  FOR EACH ROW EXECUTE FUNCTION public.update_product_stock();