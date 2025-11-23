import { useState, useEffect } from "react";
import { Header } from "@/components/pos/Header";
import { CategorySidebar } from "@/components/pos/CategorySidebar";
import { ProductGrid } from "@/components/pos/ProductGrid";
import { Cart } from "@/components/pos/Cart";
import { PaymentModal } from "@/components/pos/PaymentModal";
import { supabase } from "@/integrations/supabase/client";
import { offlineSync } from "@/lib/offlineSync";
import { CartItem, Product, Payment } from "@/types/pos";
import { toast } from "sonner";
import { useMobile } from "@/hooks/use-mobile";
import { Drawer, DrawerContent, DrawerTrigger } from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { PanelLeft, ShoppingCart } from "lucide-react";

const Index = () => {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [customer, setCustomer] = useState<{ name: string; phone?: string }>();
  const [products, setProducts] = useState<any[]>([]);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const isMobile = useMobile();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    loadProducts();
    offlineSync.init();

    const handleOnline = () => {
      setIsOnline(true);
      syncOfflineData();
    };
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const loadProducts = async () => {
    if (navigator.onLine) {
      const { data } = await supabase
        .from("products")
        .select("*, categories(id, name, icon)")
        .eq("is_active", true);

      if (data) {
        setProducts(
          data.map((p) => ({
            id: p.id,
            name: p.name,
            price: Number(p.base_price),
            category: p.categories?.id || "",
            sku: p.sku,
            stock: p.stock,
            barcode: p.barcode,
          }))
        );
        await offlineSync.cacheProducts(data);
      }
    } else {
      const cached = await offlineSync.getCachedProducts();
      setProducts(
        cached.map((p) => ({
          id: p.id,
          name: p.name,
          price: Number(p.base_price),
          category: p.category_id || "",
          sku: p.sku,
          stock: p.stock,
          barcode: p.barcode,
        }))
      );
    }
  };

  const syncOfflineData = async () => {
    const result = await offlineSync.syncToServer();
    if (result.synced > 0) {
      toast.success(`Synced ${result.synced} pending transactions`);
    }
    loadProducts();
  };

  const filteredProducts = products.filter((product) => {
    const matchesCategory = selectedCategory === "all" || product.category === selectedCategory;
    const matchesSearch =
      searchQuery === "" ||
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.sku?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.barcode?.includes(searchQuery);
    return matchesCategory && matchesSearch;
  });

  const handleSelectProduct = (product: Product) => {
    const existingIndex = cartItems.findIndex((item) => item.product.id === product.id);

    if (existingIndex >= 0) {
      const newItems = [...cartItems];
      newItems[existingIndex].quantity += 1;
      setCartItems(newItems);
    } else {
      setCartItems([
        ...cartItems,
        { product, quantity: 1, discount: 0, discountType: "percentage" },
      ]);
    }
    toast.success(`Added ${product.name} to cart`);
  };

  const handleUpdateQuantity = (index: number, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveItem(index);
      return;
    }
    const newItems = [...cartItems];
    newItems[index].quantity = quantity;
    setCartItems(newItems);
  };

  const handleRemoveItem = (index: number) => {
    const item = cartItems[index];
    setCartItems(cartItems.filter((_, i) => i !== index));
    toast.info(`Removed ${item.product.name} from cart`);
  };

  const handleUpdateDiscount = (
    index: number,
    discount: number,
    type: "percentage" | "amount"
  ) => {
    const newItems = [...cartItems];
    newItems[index].discount = discount;
    newItems[index].discountType = type;
    setCartItems(newItems);
  };

  const handleCheckout = () => {
    if (cartItems.length === 0) return;
    setPaymentModalOpen(true);
  };

  const handleConfirmPayment = async (payments: Payment[]) => {
    const subtotal = calculateTotal();
    const orderData = {
      order_number: `ORD-${Date.now()}`,
      customer_id: null,
      cashier_name: "Admin",
      subtotal,
      discount_amount: 0,
      discount_percentage: 0,
      total: subtotal,
      status: "completed",
    };

    try {
      if (isOnline) {
        const { data: order, error: orderError } = await supabase
          .from("orders")
          .insert([orderData])
          .select()
          .single();

        if (orderError) throw orderError;

        const orderItems = cartItems.map((item) => ({
          order_id: order.id,
          product_id: item.product.id,
          product_name: item.product.name,
          quantity: item.quantity,
          unit_price: item.product.price,
          discount_amount: item.discountType === "amount" ? item.discount : 0,
          discount_percentage: item.discountType === "percentage" ? item.discount : 0,
          total:
            item.product.price * item.quantity -
            (item.discountType === "percentage"
              ? (item.product.price * item.quantity * item.discount) / 100
              : item.discount),
        }));

        await supabase.from("order_items").insert(orderItems);

        const paymentRecords = payments.map((p) => ({
          order_id: order.id,
          payment_method: p.method,
          amount: p.amount,
        }));

        await supabase.from("payments").insert(paymentRecords);
      } else {
        // Queue for sync when online
        await offlineSync.addToSyncQueue({
          entity_type: "order",
          entity_id: orderData.order_number,
          action: "create",
          data: { order: orderData, items: cartItems, payments },
        });
        toast.warning("Order saved offline, will sync when online");
      }

      toast.success("Order completed successfully!", {
        description: `Total: $${subtotal.toFixed(2)}`,
      });
      
      setCartItems([]);
      setCustomer(undefined);
      setPaymentModalOpen(false);
      loadProducts();
    } catch (error) {
      console.error("Order error:", error);
      toast.error("Failed to complete order");
    }
  };

  const handleSelectCustomer = () => {
    setCustomer({ name: "Walk-in Customer", phone: "+252 61 234 5678" });
    toast.info("Customer selected");
  };

  const calculateTotal = () => {
    return cartItems.reduce((sum, item) => {
      const itemTotal = item.product.price * item.quantity;
      const itemDiscount =
        item.discountType === "percentage"
          ? itemTotal * (item.discount / 100)
          : item.discount;
      return sum + itemTotal - itemDiscount;
    }, 0);
  };

  if (isMobile) {
    return (
      <div className="h-full flex flex-col bg-background">
        <Header onSearch={setSearchQuery} cashier="Admin">
          <Drawer open={isSidebarOpen} onOpenChange={setIsSidebarOpen}>
            <DrawerTrigger asChild>
              <Button variant="ghost" size="icon">
                <PanelLeft className="h-5 w-5" />
              </Button>
            </DrawerTrigger>
            <DrawerContent>
              <CategorySidebar
                selectedCategory={selectedCategory}
                onSelectCategory={(id) => {
                  setSelectedCategory(id);
                  setIsSidebarOpen(false);
                }}
              />
            </DrawerContent>
          </Drawer>
        </Header>
        <div className="flex-1 overflow-hidden">
          <ProductGrid
            products={filteredProducts}
            onSelectProduct={handleSelectProduct}
          />
        </div>
        <footer className="bg-card border-t p-2 flex justify-between items-center">
          <Drawer open={isCartOpen} onOpenChange={setIsCartOpen}>
            <DrawerTrigger asChild>
              <Button variant="outline" className="w-full">
                <ShoppingCart className="mr-2 h-4 w-4" />
                View Cart ({cartItems.length}) - ${calculateTotal().toFixed(2)}
              </Button>
            </DrawerTrigger>
            <DrawerContent>
              <Cart
                items={cartItems}
                onUpdateQuantity={handleUpdateQuantity}
                onRemoveItem={handleRemoveItem}
                onUpdateDiscount={handleUpdateDiscount}
                onCheckout={() => {
                  setIsCartOpen(false);
                  handleCheckout();
                }}
                onSelectCustomer={handleSelectCustomer}
                customer={customer}
              />
            </DrawerContent>
          </Drawer>
        </footer>
        <PaymentModal
          open={paymentModalOpen}
          onClose={() => setPaymentModalOpen(false)}
          total={calculateTotal()}
          onConfirm={handleConfirmPayment}
        />
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-background">
      <Header onSearch={setSearchQuery} cashier="Admin" />
      
      <div className="flex-1 flex overflow-hidden">
        <CategorySidebar
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
        />
        
        <ProductGrid
          products={filteredProducts}
          onSelectProduct={handleSelectProduct}
        />
        
        <Cart
          items={cartItems}
          onUpdateQuantity={handleUpdateQuantity}
          onRemoveItem={handleRemoveItem}
          onUpdateDiscount={handleUpdateDiscount}
          onCheckout={handleCheckout}
          onSelectCustomer={handleSelectCustomer}
          customer={customer}
        />
      </div>

      <PaymentModal
        open={paymentModalOpen}
        onClose={() => setPaymentModalOpen(false)}
        total={calculateTotal()}
        onConfirm={handleConfirmPayment}
      />
    </div>
  );
};

export default Index;
