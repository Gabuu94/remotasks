import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, CheckCircle, XCircle, Smartphone, Copy } from "lucide-react";

interface Props {
  plan: { id: string; name: string; price: number; duration_days: number };
  onClose: () => void;
}

export default function PaymentModal({ plan, onClose }: Props) {
      const [mpesaMessage, setMpesaMessage] = useState("");
      const [validationError, setValidationError] = useState("");
      const [verifying, setVerifying] = useState(false);

      // Helper: Validate pasted M-PESA message
      function validateMpesaMessage(msg: string) {
        // Only check till name and amount
        const tillMatch = /fintech ventures lcc/i.test(msg);
        // Find first Ksh amount in message
        const priceStr = plan.price.toString();
        let amountMatch = false;
        const amtMatch = msg.match(/Ksh\s*([0-9]+)(?:\.\d{1,2})?/i);
        if (amtMatch) {
          amountMatch = parseInt(amtMatch[1], 10) === plan.price;
        }
        if (!tillMatch || !amountMatch) return "The payment message could not be verified. Please check and try again.";
        return "";
      }
    const tillNumber = "7172200";
    const [copied, setCopied] = useState(false);
    const handleCopy = () => {
      navigator.clipboard.writeText(tillNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    };
  // Manual payment only
  const [paymentStatus, setPaymentStatus] = useState<"idle" | "success">("idle");

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
        <DialogHeader>
          <DialogTitle>Subscribe to {plan.name}</DialogTitle>
        </DialogHeader>

        {paymentStatus === "success" ? (
          <div className="py-8 text-center">
            <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-green-500/20">
              <CheckCircle className="h-10 w-10 text-green-400" />
            </div>
            <h3 className="mb-2 text-xl font-bold">🎉 Payment Marked as Complete!</h3>
            <p className="text-sm text-muted-foreground">Your <span className="font-semibold text-foreground">{plan.name}</span> plan will be activated after admin confirmation.</p>
            <Button className="mt-6 bg-green-500 hover:bg-green-600" onClick={onClose}>Close</Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="rounded-xl border border-border bg-secondary/50 p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Plan</span>
                <span className="font-medium">{plan.name}</span>
              </div>
              <div className="mt-2 flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Amount</span>
                <span className="text-lg font-bold text-green-400">KES {plan.price}</span>
              </div>
            </div>
            <div className="rounded-xl border border-yellow-400 bg-yellow-50 p-4">
              <h4 className="font-semibold mb-2 text-yellow-700">How To Pay</h4>
              <ol className="list-decimal ml-5 text-sm text-yellow-900 space-y-1">
                <li>Go to <b>M-PESA</b></li>
                <li>Select: <b>Lipa na M-PESA</b></li>
                <li>Select: <b>Buy Goods and Services</b></li>
                <li className="flex items-center gap-2">Enter till no: <b>{tillNumber}</b>
                  <Button size="icon" variant="ghost" onClick={handleCopy} className="ml-2" title="Copy till number">
                    <Copy className="h-4 w-4" />
                  </Button>
                  {copied && <span className="text-xs text-green-600 ml-1">Copied!</span>}
                </li>
                <li>Enter amount: <b>Ksh {plan.price}</b></li>
                <li>Complete the payment, then click the button below.</li>
              </ol>
            </div>
            <div>
              <Label htmlFor="mpesa-message">Paste M-PESA Payment Message</Label>
              <textarea
                id="mpesa-message"
                className="w-full mt-1 p-2 border border-gray-300 rounded min-h-[100px] text-sm bg-white text-gray-900 font-mono resize-vertical"
                placeholder="Paste the full M-PESA confirmation message here..."
                value={mpesaMessage}
                onChange={e => {
                  setMpesaMessage(e.target.value);
                  setValidationError("");
                }}
                disabled={verifying}
                style={{ minHeight: 100, background: '#fff', color: '#222', fontFamily: 'monospace', fontSize: 14 }}
              />
              {/* Removed verification hint for client secrecy */}
              {validationError && <p className="mt-1 text-xs text-red-600">{validationError}</p>}
            </div>
            <Button
              className="w-full bg-green-500 hover:bg-green-600 text-white mt-2"
              onClick={() => {
                setVerifying(true);
                const err = validateMpesaMessage(mpesaMessage);
                if (err) {
                  setValidationError(err);
                  setVerifying(false);
                  return;
                }
                setPaymentStatus("success");
                setVerifying(false);
              }}
              disabled={verifying || !mpesaMessage.trim()}
            >
              {verifying ? "Verifying..." : "Submit Payment Message"}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
