import { Button } from "@/components/ui/button";
import { LayoutGrid, Coffee, Cookie, ShoppingBasket, Smartphone, Home } from "lucide-react";

interface CategorySidebarProps {
  selectedCategory: string;
  onSelectCategory: (categoryId: string) => void;
}

const categoryIcons = {
  LayoutGrid,
  Coffee,
  Cookie,
  ShoppingBasket,
  Smartphone,
  Home,
};

export const CategorySidebar = ({ selectedCategory, onSelectCategory }: CategorySidebarProps) => {
  const categories = [
    { id: "all", name: "All Products", icon: "LayoutGrid" },
    { id: "beverages", name: "Beverages", icon: "Coffee" },
    { id: "snacks", name: "Snacks", icon: "Cookie" },
    { id: "groceries", name: "Groceries", icon: "ShoppingBasket" },
    { id: "electronics", name: "Electronics", icon: "Smartphone" },
    { id: "household", name: "Household", icon: "Home" },
  ];

  return (
    <aside className="bg-pos-sidebar flex flex-col h-full">
      <div className="p-4 border-b border-border/50">
        <h2 className="text-pos-sidebar-foreground font-semibold text-lg">Categories</h2>
      </div>
      <nav className="flex-1 overflow-y-auto p-2 space-y-1">
        {categories.map((category) => {
          const Icon = categoryIcons[category.icon as keyof typeof categoryIcons];
          const isSelected = selectedCategory === category.id;
          return (
            <Button
              key={category.id}
              variant={isSelected ? "default" : "ghost"}
              className={`w-full justify-start text-base ${isSelected ? "bg-primary text-primary-foreground" : "text-pos-sidebar-foreground"}`}
              onClick={() => onSelectCategory(category.id)}
            >
              <Icon className="mr-3 h-5 w-5" />
              {category.name}
            </Button>
          );
        })}
      </nav>
    </aside>
  );
};
