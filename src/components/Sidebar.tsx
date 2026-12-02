import React, { useState } from 'react';
import {
  FolderDown,
  FileArchive,
  FileText,
  Music,
  Cpu,
  Film,
  Clock,
  CheckCircle2,
  Globe,
  ListOrdered,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import { DownloadItem, SidebarFilter } from '../types/idmr';

interface SidebarProps {
  downloads: DownloadItem[];
  activeFilter: SidebarFilter;
  onSelectFilter: (filter: SidebarFilter) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ downloads, activeFilter, onSelectFilter }) => {
  const [allExpanded, setAllExpanded] = useState(true);
  const [queuesExpanded, setQueuesExpanded] = useState(true);

  const countAll = downloads.length;
  const countCat = (cat: string) => downloads.filter((d) => d.category === cat).length;
  const countUnfinished = downloads.filter((d) => d.status !== 'complete').length;
  const countFinished = downloads.filter((d) => d.status === 'complete').length;
  const countMainQ = downloads.filter((d) => d.queueId === 'main').length;
  const countSyncQ = downloads.filter((d) => d.queueId === 'sync').length;

  return (
    <aside className="idm-sidebar" aria-label="Download Categories">
      <div className="idm-tree-group">
        <button
          className={`idm-tree-item ${activeFilter === 'all' ? 'active' : ''}`}
          onClick={() => onSelectFilter('all')}
        >
          <span className="idm-tree-label">
            <span
              onClick={(e) => {
                e.stopPropagation();
                setAllExpanded((v) => !v);
              }}
              style={{ display: 'inline-flex', alignItems: 'center' }}
            >
              {allExpanded ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
            </span>
            <FolderDown size={15} color="#1666d4" />
            <span>All Downloads</span>
          </span>
          <span className="idm-count-badge">{countAll}</span>
        </button>

        {allExpanded && (
          <>
            <button
              className={`idm-tree-item child ${activeFilter === 'cat:Compressed' ? 'active' : ''}`}
              onClick={() => onSelectFilter('cat:Compressed')}
            >
              <span className="idm-tree-label">
                <FileArchive size={14} color="#d97706" />
                <span>Compressed</span>
              </span>
              <span className="idm-count-badge">{countCat('Compressed')}</span>
            </button>

            <button
              className={`idm-tree-item child ${activeFilter === 'cat:Documents' ? 'active' : ''}`}
              onClick={() => onSelectFilter('cat:Documents')}
            >
              <span className="idm-tree-label">
                <FileText size={14} color="#2563eb" />
                <span>Documents</span>
              </span>
              <span className="idm-count-badge">{countCat('Documents')}</span>
            </button>

            <button
              className={`idm-tree-item child ${activeFilter === 'cat:Music' ? 'active' : ''}`}
              onClick={() => onSelectFilter('cat:Music')}
            >
              <span className="idm-tree-label">
                <Music size={14} color="#9333ea" />
                <span>Music</span>
              </span>
              <span className="idm-count-badge">{countCat('Music')}</span>
            </button>

            <button
              className={`idm-tree-item child ${activeFilter === 'cat:Programs' ? 'active' : ''}`}
              onClick={() => onSelectFilter('cat:Programs')}
            >
              <span className="idm-tree-label">
                <Cpu size={14} color="#0d9488" />
                <span>Programs</span>
              </span>
              <span className="idm-count-badge">{countCat('Programs')}</span>
            </button>

            <button
              className={`idm-tree-item child ${activeFilter === 'cat:Video' ? 'active' : ''}`}
              onClick={() => onSelectFilter('cat:Video')}
            >
              <span className="idm-tree-label">
                <Film size={14} color="#dc2626" />
                <span>Video</span>
              </span>
              <span className="idm-count-badge">{countCat('Video')}</span>
            </button>
          </>
        )}
      </div>

      <div className="idm-tree-group">
        <button
          className={`idm-tree-item ${activeFilter === 'unfinished' ? 'active' : ''}`}
          onClick={() => onSelectFilter('unfinished')}
        >
          <span className="idm-tree-label">
            <Clock size={15} color="#d97706" />
            <span>Unfinished</span>
          </span>
          <span className="idm-count-badge">{countUnfinished}</span>
        </button>

        <button
          className={`idm-tree-item ${activeFilter === 'finished' ? 'active' : ''}`}
          onClick={() => onSelectFilter('finished')}
        >
          <span className="idm-tree-label">
            <CheckCircle2 size={15} color="#16a34a" />
            <span>Finished</span>
          </span>
          <span className="idm-count-badge">{countFinished}</span>
        </button>

        <button
          className={`idm-tree-item ${activeFilter === 'grabber' ? 'active' : ''}`}
          onClick={() => onSelectFilter('grabber')}
        >
          <span className="idm-tree-label">
            <Globe size={15} color="#0284c7" />
            <span>Grabber projects</span>
          </span>
        </button>
      </div>

      <div className="idm-tree-group">
        <button
          className="idm-tree-item"
          onClick={() => setQueuesExpanded((v) => !v)}
        >
          <span className="idm-tree-label">
            {queuesExpanded ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
            <ListOrdered size={15} color="#4f46e5" />
            <span>Queues</span>
          </span>
        </button>

        {queuesExpanded && (
          <>
            <button
              className={`idm-tree-item child ${activeFilter === 'queue:main' ? 'active' : ''}`}
              onClick={() => onSelectFilter('queue:main')}
            >
              <span className="idm-tree-label">
                <span>Main Download Queue</span>
              </span>
              <span className="idm-count-badge">{countMainQ}</span>
            </button>

            <button
              className={`idm-tree-item child ${activeFilter === 'queue:sync' ? 'active' : ''}`}
              onClick={() => onSelectFilter('queue:sync')}
            >
              <span className="idm-tree-label">
                <span>Synchronization Queue</span>
              </span>
              <span className="idm-count-badge">{countSyncQ}</span>
            </button>
          </>
        )}
      </div>
    </aside>
  );
};
