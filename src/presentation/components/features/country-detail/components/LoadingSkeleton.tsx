import { motion } from 'framer-motion';

interface LoadingSkeletonProps {
  className?: string;
}

export function LoadingSkeleton({ className = '' }: LoadingSkeletonProps) {
  return (
    <motion.div
      animate={{ opacity: [0.4, 0.8, 0.4] }}
      transition={{ duration: 1.5, repeat: Infinity }}
      className={`bg-slate-200 dark:bg-slate-700 rounded ${className}`}
    />
  );
}

export function MapLoadingState() {
  return (
    <div className="flex items-center justify-center h-full">
      <div className="text-center space-y-4">
        <LoadingSkeleton className="w-16 h-16 rounded-full mx-auto" />
        <p className="text-slate-500 dark:text-slate-400">Loading world map...</p>
      </div>
    </div>
  );
}

export function PanelLoadingState() {
  return (
    <div className="absolute right-0 top-0 bottom-0 w-full max-w-md bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-l border-slate-200 dark:border-slate-700 shadow-2xl z-[1001] p-4 space-y-4">
      <div className="flex items-center gap-3">
        <LoadingSkeleton className="w-10 h-7 rounded" />
        <div className="space-y-2">
          <LoadingSkeleton className="w-32 h-5" />
          <LoadingSkeleton className="w-24 h-3" />
        </div>
      </div>
      <LoadingSkeleton className="w-full h-48 rounded-xl" />
      <div className="grid grid-cols-2 gap-4">
        {[...Array(6)].map((_, i) => (
          <LoadingSkeleton key={i} className="h-16 rounded-lg" />
        ))}
      </div>
    </div>
  );
}