import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Banknote, Smartphone, CreditCard } from "lucide-react";
import { Payment } from "@/types/pos";

interface PaymentModalProps {
  open: boolean;
  onClose: () => void;
  total: number;
  onConfirm: (payments: Payment[]) => void;
}

export const PaymentModal = ({ open, onClose, total, onConfirm }: PaymentModalProps) => {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [currentAmount, setCurrentAmount] = useState<string>("");
  const [selectedMethod, setSelectedMethod] = useState<Payment['method']>('cash');

  const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);
  const remaining = total - totalPaid;

  const paymentMethods: { id: Payment['method']; label: string; icon: any }[] = [
    { id: 'cash', label: 'Cash', icon: Banknote },
    { id: 'evc_plus', label: 'EVC Plus', icon: Smartphone },
    { id: 'zaad', label: 'ZAAD', icon: Smartphone },
    { id: 'waffi', label: 'WAFFI', icon: Smartphone },
    { id: 'edahab', label: 'E-DAHAB', icon: Smartphone },
  ];

  const handleAddPayment = () => {
    const amount = parseFloat(currentAmount);
    if (amount > 0 && amount <= remaining) {
      setPayments([...payments, { method: selectedMethod, amount }]);
      setCurrentAmount("");
    }
  };

  const handlePayFull = (method: Payment['method']) => {
    setPayments([{ method, amount: total }]);
  };

  const handleConfirm = () => {
    if (remaining <= 0) {
      onConfirm(payments);
      setPayments([]);
      setCurrentAmount("");
      onClose();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Process Payment</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div className="p-4 bg-secondary/50 rounded-lg">
              <p className="text-sm text-muted-foreground">Total Amount</p>
              <p className="text-2xl font-bold text-primary">${total.toFixed(2)}</p>
            </div>
            <div className="p-4 bg-pos-success/10 rounded-lg">
              <p className="text-sm text-muted-foreground">Paid</p>
              <p className="text-2xl font-bold text-pos-success">${totalPaid.toFixed(2)}</p>
            </div>
            <div className="p-4 bg-destructive/10 rounded-lg">
              <p className="text-sm text-muted-foreground">Remaining</p>
              <p className="text-2xl font-bold text-destructive">${remaining.toFixed(2)}</p>
            </div>
          </div>

          <Separator />

          <div className="space-y-3">
            <Label>Select Payment Method</Label>
            <div className="grid grid-cols-5 gap-2">
              {paymentMethods.map((method) => {
                const Icon = method.icon;
                const isSelected = selectedMethod === method.id;
                return (
                  <Button
                    key={method.id}
                    variant={isSelected ? "default" : "outline"}
                    className="flex flex-col h-auto py-3"
                    onClick={() => setSelectedMethod(method.id)}
                  >
                    <Icon className="h-5 w-5 mb-1" />
                    <span className="text-xs">{method.label}</span>
                  </Button>
                );
              })}
            </div>
          </div>

          <div className="flex gap-2">
            <div className="flex-1">
              <Label>Amount</Label>
              <Input
                type="number"
                placeholder="Enter amount"
                value={currentAmount}
                onChange={(e) => setCurrentAmount(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddPayment()}
              />
            </div>
            <div className="flex gap-2 items-end">
              <Button onClick={handleAddPayment} disabled={!currentAmount}>
                Add
              </Button>
              <Button
                variant="secondary"
                onClick={() => handlePayFull(selectedMethod)}
                disabled={payments.length > 0}
              >
                Pay Full
              </Button>
            </div>
          </div>

          {payments.length > 0 && (
            <div className="space-y-2">
              <Label>Payments Added</Label>
              {payments.map((payment, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg"
                >
                  <div className="flex items-center gap-2">
                    <Badge>{payment.method.toUpperCase()}</Badge>
                    <span className="text-sm">${payment.amount.toFixed(2)}</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setPayments(payments.filter((_, i) => i !== index))}
                  >
                    Remove
                  </Button>
                </div>
              ))}
            </div>
          )}

          <Separator />

          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button
              onClick={handleConfirm}
              disabled={remaining > 0}
              className="flex-1 bg-pos-success hover:bg-pos-success/90"
            >
              <CreditCard className="mr-2 h-4 w-4" />
              Complete Payment
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
