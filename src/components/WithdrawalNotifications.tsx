import { useEffect, useState } from "react";

const sampleWithdrawals = [
  { phone: "254712***890", amount: 2500 },
  { phone: "254798***123", amount: 4800 },
  { phone: "254701***456", amount: 1200 },
  { phone: "254733***789", amount: 3600 },
  { phone: "254722***234", amount: 8100 },
  { phone: "254710***567", amount: 1450 },
  { phone: "254745***012", amount: 5760 },
  { phone: "254756***345", amount: 2300 },
  { phone: "254768***678", amount: 920 },
  { phone: "254781***901", amount: 6700 },
];

export default function WithdrawalNotifications() {
  const [index, setIndex] = useState(0);
  const [secondsAgo, setSecondsAgo] = useState(0);

  useEffect(() => {
    const rotate = () => {
      setIndex((prev) => (prev + 1) % sampleWithdrawals.length);
      setSecondsAgo(Math.floor(Math.random() * 30) + 2);
    };

    rotate();
    const interval = setInterval(rotate, 5000);
    return () => clearInterval(interval);
  }, []);

  const notification = sampleWithdrawals[index];

  return (
    <div className="rounded-xl border border-green-500/30 bg-card px-4 py-3 shadow-sm backdrop-blur-sm">
      <p className="text-sm font-medium text-green-300">
        {notification.phone} withdrew <span className="text-green-400 font-bold">KES {notification.amount.toLocaleString()}</span> • via M-Pesa • {secondsAgo}s ago
      </p>
    </div>
  );
}
