export function StatCard({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="stat">
      <small>{label}</small>
      <strong>{value}</strong>
    </div>
  );
}
