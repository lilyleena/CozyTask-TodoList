/** Templates remount on navigation, giving each page a soft entrance. */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="animate-page-in">{children}</div>
}
