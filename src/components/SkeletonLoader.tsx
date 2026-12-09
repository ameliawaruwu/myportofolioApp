/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";

export function SkeletonBlock({ className = "", ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={`animate-pulse bg-slate-200 dark:bg-zinc-800 rounded-md ${className}`} {...props} />;
}

export function ProfileSkeleton() {
  return (
    <div className="space-y-6">
      <SkeletonBlock className="h-10 w-2/3" />
      <SkeletonBlock className="h-6 w-full" />
      <SkeletonBlock className="h-24 w-full" />
      <div className="flex gap-4">
        <SkeletonBlock className="h-12 w-32" />
        <SkeletonBlock className="h-12 w-32" />
      </div>
    </div>
  );
}

export function BentoSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      <div className="md:col-span-2 p-6 rounded-2xl border border-slate-100 dark:border-zinc-900 bg-white dark:bg-zinc-900 space-y-4">
        <SkeletonBlock className="h-8 w-1/3" />
        <SkeletonBlock className="h-4 w-full" />
        <SkeletonBlock className="h-4 w-5/6" />
        <SkeletonBlock className="h-4 w-2/3" />
      </div>
      <div className="p-6 rounded-2xl border border-slate-100 dark:border-zinc-900 bg-white dark:bg-zinc-900 space-y-4">
        <SkeletonBlock className="h-8 w-1/2" />
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: 8 }).map((_, i) => (
            <SkeletonBlock key={i} className="h-6 w-16" />
          ))}
        </div>
      </div>
    </div>
  );
}

export function TimelineSkeleton() {
  return (
    <div className="space-y-8">
      {Array.from({ length: 2 }).map((_, i) => (
        <div key={i} className="relative pl-8 border-l border-slate-200 dark:border-zinc-800 space-y-3">
          <div className="absolute left-[-5px] top-1 w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-zinc-700" />
          <SkeletonBlock className="h-6 w-1/4" />
          <SkeletonBlock className="h-5 w-1/3" />
          <SkeletonBlock className="h-16 w-full" />
        </div>
      ))}
    </div>
  );
}

export function ProjectGridSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="rounded-2xl border border-slate-100 dark:border-zinc-900 bg-white dark:bg-zinc-900 overflow-hidden space-y-4">
          <SkeletonBlock className="aspect-video w-full rounded-b-none" />
          <div className="p-6 space-y-4">
            <SkeletonBlock className="h-6 w-3/4" />
            <SkeletonBlock className="h-12 w-full" />
            <div className="flex gap-2">
              <SkeletonBlock className="h-5 w-12" />
              <SkeletonBlock className="h-5 w-16" />
              <SkeletonBlock className="h-5 w-14" />
            </div>
            <div className="flex gap-4 pt-2">
              <SkeletonBlock className="h-9 w-24" />
              <SkeletonBlock className="h-9 w-24" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
