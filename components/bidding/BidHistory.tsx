import { formatLKR, timeAgo } from "@/lib/utils/formatters";
import type { Bid } from "@/lib/types";

interface BidHistoryProps {
  bids: Bid[];
}

export default function BidHistory({ bids }: BidHistoryProps) {
  const anonymize = (id: string) => `***${id.slice(-3)}`;

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border text-muted">
            <th className="text-left py-2 px-3 font-medium">#</th>
            <th className="text-left py-2 px-3 font-medium">Bidder</th>
            <th className="text-right py-2 px-3 font-medium">Amount</th>
            <th className="text-right py-2 px-3 font-medium">Time</th>
          </tr>
        </thead>
        <tbody>
          {bids.map((bid, i) => (
            <tr
              key={bid.id}
              className={`border-b border-border/50 ${
                i === 0 ? "bg-accent/5" : ""
              }`}
            >
              <td className="py-2 px-3 text-muted font-mono">{bids.length - i}</td>
              <td className="py-2 px-3 font-mono text-muted">
                {anonymize(bid.bidder_id)}
                {bid.is_winning && (
                  <span className="ml-2 text-accent text-xs">WINNING</span>
                )}
              </td>
              <td className="py-2 px-3 text-right font-mono font-bold text-white">
                {formatLKR(bid.amount)}
              </td>
              <td className="py-2 px-3 text-right text-muted text-xs">
                {timeAgo(bid.created_at)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
