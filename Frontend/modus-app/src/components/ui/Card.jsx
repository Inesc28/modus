export default function Card({ as: Tag = 'div', className = '', children, ...props }) {
  return (
    <Tag
      className={`rounded-card border border-modus-pervinca/80 bg-white shadow-card ${className}`}
      {...props}
    >
      {children}
    </Tag>
  );
}
