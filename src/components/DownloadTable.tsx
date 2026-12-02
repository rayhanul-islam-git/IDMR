import React, { useEffect, useState } from 'react';
import {
  FileArchive,
  FileText,
  Music,
  Cpu,
  Film,
  File as FileIcon,
  Search,
  ArrowUpDown,
} from 'lucide-react';
import { DownloadItem } from '../types/idmr';
import { formatBytes, formatDate, formatEta, formatSpeed } from '../data/categories';

type SortKey = 'fileName' | 'totalBytes' | 'status' | 'speedBps' | 'lastTryAt';

interface DownloadTableProps {
  items: DownloadItem[];
  selectedId: string | null;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSelect: (id: string) => void;
  onDoubleClick: (item: DownloadItem) => void;
  onResume: (id: string) => void;
  onPause: (id: string) => void;
  onDelete: (id: string) => void;
  onOpenFolder: (item: DownloadItem) => void;
  onCopyUrl: (url: string) => void;
}

function getCategoryIcon(cat: string) {
  switch (cat) {
    case 'Compressed':
      return <FileArchive size={15} color="#d97706" />;
    case 'Documents':
      return <FileText size={15} color="#2563eb" />;
    case 'Music':
      return <Music size={15} color="#9333ea" />;
    case 'Programs':
      return <Cpu size={15} color="#0d9488" />;
    case 'Video':
      return <Film size={15} color="#dc2626" />;
    default:
      return <FileIcon size={15} color="#64748b" />;
  }
}

export const DownloadTable: React.FC<DownloadTableProps> = ({
  items,
  selectedId,
  searchQuery,
  onSearchChange,
  onSelect,
  onDoubleClick,
  onResume,
  onPause,
  onDelete,
  onOpenFolder,
  onCopyUrl,
}) => {
  const [sortKey, setSortKey] = useState<SortKey>('lastTryAt');
  const [sortAsc, setSortAsc] = useState(false);
  const [ctxMenu, setCtxMenu] = useState<{ x: number; y: number; item: DownloadItem } | null>(null);

  useEffect(() => {
    const close = () => setCtxMenu(null);
    window.addEventListener('click', close);
    return () => window.removeEventListener('click', close);
  }, []);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc((v) => !v);
    else {
      setSortKey(key);
      setSortAsc(true);
    }
  };

  const sorted = [...items].sort((a, b) => {
    let cmp = 0;
    if (sortKey === 'fileName') cmp = a.fileName.localeCompare(b.fileName);
    else if (sortKey === 'totalBytes') cmp = a.totalBytes - b.totalBytes;
    else if (sortKey === 'speedBps') cmp = a.speedBps - b.speedBps;
    else if (sortKey === 'status') cmp = a.status.localeCompare(b.status);
    else cmp = a.lastTryAt.localeCompare(b.lastTryAt);
    return sortAsc ? cmp : -cmp;
  });

  return (
    <div className="idm-main-pane">
      <div className="idm-subbar">
        <div className="idm-search-box">
          <Search size={13} color="var(--text-muted)" />
          <input
            type="text"
            placeholder="Filter downloads by name, URL, or description..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
        <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
          Double-click any row to inspect live multi-segment progress
        </div>
      </div>

      <div className="idm-table-wrap">
        <table className="idm-table">
          <thead>
            <tr>
              <th style={{ width: '28%' }} onClick={() => toggleSort('fileName')}>
                File Name <ArrowUpDown size={11} style={{ verticalAlign: 'middle', opacity: 0.6 }} />
              </th>
              <th style={{ width: '5%' }}>Q</th>
              <th style={{ width: '10%' }} onClick={() => toggleSort('totalBytes')}>
                Size
              </th>
              <th style={{ width: '17%' }} onClick={() => toggleSort('status')}>
                Status
              </th>
              <th style={{ width: '9%' }}>Time left</th>
              <th style={{ width: '11%' }} onClick={() => toggleSort('speedBps')}>
                Transfer rate
              </th>
              <th style={{ width: '13%' }} onClick={() => toggleSort('lastTryAt')}>
                Last Try Date
              </th>
              <th style={{ width: '17%' }}>Description</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((item) => {
              const pct =
                item.totalBytes > 0
                  ? Math.min(100, (item.downloadedBytes / item.totalBytes) * 100)
                  : item.status === 'complete'
                    ? 100
                    : 0;
              const statusLabel =
                item.status === 'complete'
                  ? 'Complete'
                  : item.status === 'downloading'
                    ? `${pct.toFixed(1)}%`
                    : item.status === 'paused'
                      ? `Paused (${pct.toFixed(1)}%)`
                      : item.status === 'queued'
                        ? `Queued (${pct.toFixed(0)}%)`
                        : item.status === 'error'
                          ? 'Error'
                          : item.status;

              return (
                <tr
                  key={item.id}
                  className={selectedId === item.id ? 'selected' : ''}
                  onClick={() => onSelect(item.id)}
                  onDoubleClick={() => onDoubleClick(item)}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    onSelect(item.id);
                    setCtxMenu({ x: e.clientX, y: e.clientY, item });
                  }}
                >
                  <td title={item.url}>
                    <div className="idm-file-cell">
                      {getCategoryIcon(item.category)}
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {item.fileName}
                      </span>
                    </div>
                  </td>
                  <td>{item.queueId === 'main' ? 'M' : item.queueId === 'sync' ? 'S' : ''}</td>
                  <td>{formatBytes(item.totalBytes)}</td>
                  <td>
                    <div className="idm-status-cell">
                      <div className="idm-mini-bar">
                        <div
                          className={`idm-mini-bar-fill ${
                            item.status === 'paused'
                              ? 'paused'
                              : item.status === 'error'
                                ? 'error'
                                : ''
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span>{statusLabel}</span>
                    </div>
                  </td>
                  <td>{item.status === 'downloading' ? formatEta(item.etaSeconds) : ''}</td>
                  <td style={{ color: item.speedBps > 0 ? 'var(--idm-green)' : undefined, fontWeight: item.speedBps > 0 ? 600 : 400 }}>
                    {formatSpeed(item.speedBps)}
                  </td>
                  <td>{formatDate(item.lastTryAt)}</td>
                  <td title={item.errorMessage || item.description}>
                    {item.errorMessage ? (
                      <span style={{ color: 'var(--idm-red)' }}>{item.errorMessage}</span>
                    ) : (
                      item.description
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {sorted.length === 0 && (
          <div className="idm-empty-state">
            <div style={{ fontWeight: 600, fontSize: 13.5 }}>No downloads in this view</div>
            <div style={{ fontSize: 12 }}>
              Click <strong>Add URL</strong> or <strong>Batch</strong> in the toolbar to start a multi-segment download.
            </div>
          </div>
        )}
      </div>

      {ctxMenu && (
        <div className="idm-context-menu" style={{ top: ctxMenu.y, left: ctxMenu.x }}>
          <button className="idm-dropdown-item" onClick={() => onDoubleClick(ctxMenu.item)}>
            <span>Show Download Progress...</span>
          </button>
          <div className="idm-dropdown-sep" />
          {ctxMenu.item.status !== 'complete' && ctxMenu.item.status !== 'downloading' && (
            <button className="idm-dropdown-item" onClick={() => onResume(ctxMenu.item.id)}>
              <span>Resume Download</span>
            </button>
          )}
          {ctxMenu.item.status === 'downloading' && (
            <button className="idm-dropdown-item" onClick={() => onPause(ctxMenu.item.id)}>
              <span>Stop Download</span>
            </button>
          )}
          <button className="idm-dropdown-item" onClick={() => onCopyUrl(ctxMenu.item.url)}>
            <span>Copy Download URL</span>
          </button>
          <button className="idm-dropdown-item" onClick={() => onOpenFolder(ctxMenu.item)}>
            <span>Open Containing Folder</span>
          </button>
          <div className="idm-dropdown-sep" />
          <button
            className="idm-dropdown-item"
            style={{ color: 'var(--idm-red)' }}
            onClick={() => onDelete(ctxMenu.item.id)}
          >
            <span>Remove from List</span>
          </button>
        </div>
      )}
    </div>
  );
};
