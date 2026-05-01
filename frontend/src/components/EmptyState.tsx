interface EmptyStateProps {
  message: string;
  role?: 'status' | 'alert';
}

export default function EmptyState({ message, role = 'status' }: EmptyStateProps) {
  return (
    <div role={role} className="empty-state">
      {message}
    </div>
  );
}
