export function Footer() {
  return (
    <footer className="bg-dark-surface border-t border-dark-border py-3 px-4">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center text-xs text-slate-500">
        <div>Necromunda Data Visualizer v1.0.2 - Powered by @memgraph/orb</div>
        <div className="mt-2 md:mt-0">
          <a href="#" className="text-slate-400 hover:text-primary">Documentation</a> • 
          <a href="#" className="text-slate-400 hover:text-primary">Privacy Policy</a> • 
          <a href="#" className="text-slate-400 hover:text-primary">Terms of Use</a>
        </div>
      </div>
    </footer>
  );
}
