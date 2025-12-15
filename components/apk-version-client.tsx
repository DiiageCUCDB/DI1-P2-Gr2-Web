'use client';

import { useState, useEffect } from 'react';
import { ApkVersionSelector } from './apk-version-selector';

// Define the interface (should be shared with apk-version-selector.tsx)
interface ApkVersion {
  id: number;
  tag_name: string;
  name: string;
  published_at: string;
  apk_available: boolean;
  apk_info: {
    name: string;
    download_url: string;
    size: number;
    download_count: number;
  } | null;
}

export function ApkVersionClient() {
  const [releases, setReleases] = useState<ApkVersion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchReleases = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const response = await fetch('/api/releases');
        
        if (!response.ok) {
          throw new Error(`Failed to fetch releases: ${response.status}`);
        }
        
        const data = await response.json();
        
        // The API returns { result: { releases: [...] } }
        const releasesData = data.result?.releases || data.releases || [];
        
        // Filter only releases with APK available and sort by published date (newest first)
        const releasesWithApk = releasesData
          .filter((release: any) => release.apk_available)
          .sort((a: any, b: any) => 
            new Date(b.published_at).getTime() - new Date(a.published_at).getTime()
          );
        
        setReleases(releasesWithApk);
      } catch (err) {
        console.error('Error fetching releases:', err);
        setError(err instanceof Error ? err.message : 'Failed to load releases');
        setReleases([]);
      } finally {
        setLoading(false);
      }
    };

    fetchReleases();
  }, []); // Empty dependency array means this runs once on mount

  const latestVersion = releases[0] || null;

  // Loading state
  if (loading) {
    return (
      <div className="w-full max-w-4xl mx-auto">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-end animate-pulse">
          <div className="flex-1 space-y-3">
            <div className="h-4 bg-gray-200 rounded w-24"></div>
            <div className="h-10 bg-gray-200 rounded"></div>
          </div>
          <div className="h-10 bg-gray-200 rounded w-32"></div>
        </div>
        <div className="mt-6 h-32 bg-gray-100 rounded-lg"></div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="text-center py-8 w-full max-w-4xl mx-auto">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-red-700 mb-2">
            Failed to Load Releases
          </h3>
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // No releases state
  if (!latestVersion) {
    return (
      <div className="text-center py-8 w-full max-w-4xl mx-auto">
        <p className="text-blue-dark">No versions available at the moment.</p>
        <p className="text-blue-dark text-sm mt-2">
          Check the GitHub repository for available releases.
        </p>
      </div>
    );
  }

  // Success state - render the version selector
  return <ApkVersionSelector versions={releases} selectedVersion={latestVersion} />;
}