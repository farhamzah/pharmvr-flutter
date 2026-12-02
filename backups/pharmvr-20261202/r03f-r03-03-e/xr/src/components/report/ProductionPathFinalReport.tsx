import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SCENE_ROUTES } from '../../data/sceneRoutes';
import { tabletBatchBuildEnabled } from '../../features/tablet-batch-r01/batch';
import {
  ProductionPathReportService,
  type ProductionPathCertificate,
  type ProductionPathReportData,
} from '../../services/ProductionPathReportService';
import {
  PRODUCTION_PATH_SCENES,
  PRODUCTION_PATH_TITLE,
  type ProductionPathSceneSlug,
} from '../../utils/productionPathSummary';

type ProductionSceneReportItem = {
  slug: ProductionPathSceneSlug;
  title: string;
  completed: boolean;
};

const formatDate = (value?: string): string => {
  if (!value) return 'Not available';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Not available';
  return date.toLocaleString('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
};

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: '100vh',
    background: '#eef3f7',
    color: '#172033',
    fontFamily: 'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    padding: '32px',
    boxSizing: 'border-box',
  },
  shell: {
    width: 'min(1180px, 100%)',
    margin: '0 auto',
    display: 'grid',
    gap: '18px',
  },
  hero: {
    background: '#0f2438',
    color: '#f8fafc',
    borderRadius: '14px',
    padding: '28px',
    boxShadow: '0 18px 40px rgba(15, 36, 56, 0.22)',
  },
  eyebrow: {
    margin: 0,
    color: '#67e8f9',
    fontSize: '13px',
    fontWeight: 800,
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
  },
  title: {
    margin: '8px 0 8px',
    fontSize: 'clamp(28px, 4vw, 44px)',
    lineHeight: 1.08,
  },
  subtitle: {
    margin: 0,
    color: '#cbd5e1',
    maxWidth: '760px',
    lineHeight: 1.6,
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
    gap: '14px',
  },
  card: {
    background: '#ffffff',
    border: '1px solid #d8e0e7',
    borderRadius: '12px',
    padding: '18px',
    boxShadow: '0 8px 20px rgba(15, 36, 56, 0.08)',
  },
  metric: {
    margin: '6px 0 0',
    fontSize: '30px',
    fontWeight: 850,
    color: '#0f2438',
  },
  label: {
    margin: 0,
    color: '#607086',
    fontSize: '13px',
    fontWeight: 750,
    textTransform: 'uppercase',
  },
  sectionTitle: {
    margin: '0 0 14px',
    color: '#0f2438',
    fontSize: '20px',
  },
  sceneGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '10px',
  },
  sceneRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '11px 12px',
    borderRadius: '9px',
    border: '1px solid #dbe4ea',
    background: '#f8fafc',
  },
  badge: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: '26px',
    height: '26px',
    borderRadius: '50%',
    fontWeight: 900,
    fontSize: '13px',
  },
  actions: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '10px',
  },
  button: {
    border: 0,
    borderRadius: '9px',
    padding: '11px 15px',
    fontWeight: 800,
    cursor: 'pointer',
  },
};

const ProductionPathFinalReport: React.FC = () => {
  const navigate = useNavigate();
  const [backendReport, setBackendReport] = useState<ProductionPathReportData | null>(null);
  const [isReportLoading, setIsReportLoading] = useState(true);
  const [certificate, setCertificate] = useState<ProductionPathCertificate | null>(null);
  const [isGeneratingCertificate, setIsGeneratingCertificate] = useState(false);
  const [isOpeningCertificate, setIsOpeningCertificate] = useState(false);
  const [certificateMessage, setCertificateMessage] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const loadReport = async () => {
      setIsReportLoading(true);
      try {
        const report = await ProductionPathReportService.getProductionPathReport();
        if (!isMounted) return;
        setBackendReport(report);
        setCertificate(report.certificate);
      } catch {
        if (!isMounted) return;
        setBackendReport(null);
        setCertificate(null);
      } finally {
        if (isMounted) setIsReportLoading(false);
      }
    };

    void loadReport();
    return () => {
      isMounted = false;
    };
  }, []);

  const sceneItems = useMemo<ProductionSceneReportItem[]>(() => {
    return PRODUCTION_PATH_SCENES.map(slug => {
      const report = backendReport?.scene_results.find(scene => scene.scene_slug === slug);
      return {
        slug,
        title: report?.title ?? SCENE_ROUTES[slug]?.title ?? slug,
        completed: report?.completed === true,
      };
    });
  }, [backendReport]);

  const totalScenes = PRODUCTION_PATH_SCENES.length;
  const completedScenes = backendReport ? sceneItems.filter(item => item.completed).length : null;
  const isCompleted = backendReport?.production_path_completed === true && completedScenes === totalScenes;
  const status = isReportLoading ? 'Checking' : !backendReport ? 'Unverified' : isCompleted ? 'Completed' : 'In Progress';
  const title = backendReport?.production_path_title ?? PRODUCTION_PATH_TITLE;
  const averageScore = backendReport?.average_score;
  const generatedAt = backendReport?.generated_at;
  const lastCompletedScene = backendReport?.last_completed_scene ?? 'Not available';
  const activeCertificate = isCompleted ? certificate : null;

  const handleGenerateCertificate = async () => {
    if (isGeneratingCertificate) return;
    setIsGeneratingCertificate(true);
    setCertificateMessage(null);

    try {
      const generated = await ProductionPathReportService.generateProductionPathCertificate();
      setCertificate(generated);
      setCertificateMessage(`Certificate generated: ${generated.certificate_id}`);
    } catch (error) {
      setCertificateMessage(error instanceof Error ? error.message : 'Unable to generate certificate.');
    } finally {
      setIsGeneratingCertificate(false);
    }
  };

  const handleOpenCertificate = async () => {
    if (isOpeningCertificate) return;
    setIsOpeningCertificate(true);
    setCertificateMessage(null);

    try {
      await ProductionPathReportService.openProductionPathCertificate();
    } catch (error) {
      setCertificateMessage(error instanceof Error ? error.message : 'Unable to open certificate.');
    } finally {
      setIsOpeningCertificate(false);
    }
  };

  const canGenerateCertificate = Boolean(activeCertificate?.eligible && activeCertificate.status !== 'issued');
  const downloadAvailable = Boolean(activeCertificate?.download_url);

  return (
    <main style={styles.page}>
      <div style={styles.shell}>
        <section style={styles.hero}>
          <p style={styles.eyebrow}>PHARMVR</p>
          <h1 style={styles.title}>Production Path Report</h1>
          <p style={styles.subtitle}>
            {title}
          </p>
          {tabletBatchBuildEnabled&&<button style={styles.button} type="button" onClick={()=>navigate('/batch/tablet')}>Alur batch tablet</button>}
        </section>

        <section style={styles.grid}>
          <div style={styles.card}>
            <p style={styles.label}>Completion Status</p>
            <p style={styles.metric}>{status}</p>
          </div>
          <div style={styles.card}>
            <p style={styles.label}>Progress</p>
            <p style={styles.metric}>{completedScenes === null ? 'N/A' : completedScenes + ' / ' + totalScenes}</p>
          </div>
          <div style={styles.card}>
            <p style={styles.label}>Average Score</p>
            <p style={styles.metric}>{averageScore != null ? Math.round(averageScore) : 'N/A'}</p>
          </div>
          <div style={styles.card}>
            <p style={styles.label}>Last Completed</p>
            <p style={{ ...styles.metric, fontSize: '22px' }}>{lastCompletedScene}</p>
          </div>
        </section>

        {isReportLoading && (
          <section style={{ ...styles.card, borderColor: '#38bdf8', background: '#eff6ff' }}>
            <h2 style={styles.sectionTitle}>Checking saved training progress</h2>
          </section>
        )}

        {!backendReport && !isReportLoading && (
          <section style={{ ...styles.card, borderColor: '#f59e0b', background: '#fffbeb' }}>
            <h2 style={styles.sectionTitle}>Progress could not be verified</h2>
            <p style={{ margin: 0, color: '#7c5a12', lineHeight: 1.6 }}>
              Reload the report while signed in to check saved sessions and post-tests.
            </p>
          </section>
        )}

        <section style={styles.card}>
          <h2 style={styles.sectionTitle}>Production Scenes</h2>
          <div style={styles.sceneGrid}>
            {sceneItems.map((item, index) => (
              <div key={item.slug} style={styles.sceneRow}>
                <span
                  style={{
                    ...styles.badge,
                    background: item.completed ? '#dcfce7' : '#e2e8f0',
                    color: item.completed ? '#166534' : '#475569',
                  }}
                >
                  {item.completed ? '✓' : index + 1}
                </span>
                <div>
                  <div style={{ fontWeight: 850, color: '#172033' }}>{item.title}</div>
                  <div style={{ color: '#607086', fontSize: '13px' }}>{item.slug}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section style={styles.grid}>
          <div style={styles.card}>
            <h2 style={styles.sectionTitle}>Learning Summary</h2>
            <p>Reflections completed: <strong>{backendReport?.total_reflections_completed ?? 'N/A'}</strong></p>
            <p>Hotspots visited: <strong>{backendReport?.total_hotspots_visited ?? 'N/A'}</strong></p>
            <p>Generated at: <strong>{formatDate(generatedAt)}</strong></p>
          </div>

          <div style={styles.card}>
            <h2 style={styles.sectionTitle}>Certificate</h2>
            <p><strong>Certificate:</strong> Production Path Completed</p>
            <p><strong>Path:</strong> {title}</p>
            <p><strong>Completed date:</strong> {formatDate(activeCertificate?.issued_at ?? undefined)}</p>
            <p><strong>Certificate ID:</strong> {activeCertificate?.certificate_id ?? 'Pending backend certificate generation'}</p>
            <p><strong>Status:</strong> {activeCertificate?.status ?? (backendReport ? 'not_eligible' : 'unverified')}</p>
            {certificateMessage && (
              <p style={{ color: activeCertificate?.status === 'issued' ? '#166534' : '#92400e' }}>{certificateMessage}</p>
            )}
            <button
              style={{
                ...styles.button,
                background: canGenerateCertificate ? '#16a34a' : '#cbd5e1',
                color: canGenerateCertificate ? '#ffffff' : '#475569',
                cursor: canGenerateCertificate ? 'pointer' : 'not-allowed',
              }}
              disabled={!canGenerateCertificate || isGeneratingCertificate}
              onClick={handleGenerateCertificate}
            >
              {isGeneratingCertificate ? 'Generating...' : activeCertificate?.status === 'issued' ? 'Certificate Issued' : 'Generate Certificate'}
            </button>
          </div>
        </section>

        <section style={styles.actions}>
          <button style={{ ...styles.button, background: '#0f2438', color: '#ffffff' }} onClick={() => navigate('/lobby')}>
            Back to Lobby
          </button>
          <button style={{ ...styles.button, background: '#0ea5e9', color: '#ffffff' }} onClick={() => navigate('/scene/hygiene')}>
            Review Production Path
          </button>
          <button
            style={{
              ...styles.button,
              background: downloadAvailable ? '#0ea5e9' : '#e2e8f0',
              color: downloadAvailable ? '#ffffff' : '#475569',
              cursor: downloadAvailable ? 'pointer' : 'not-allowed',
            }}
            disabled={!downloadAvailable}
            onClick={handleOpenCertificate}
          >
            {downloadAvailable ? (isOpeningCertificate ? 'Opening Certificate...' : 'Download Certificate') : 'Download Certificate - Coming Soon'}
          </button>
          {activeCertificate?.certificate_id && (
            <button
              style={{ ...styles.button, background: '#f8fafc', color: '#0f2438', border: '1px solid #d8e0e7' }}
              onClick={() => navigate(`/verify/certificate/${activeCertificate.certificate_id}`)}
            >
              Verify Certificate
            </button>
          )}
        </section>
      </div>
    </main>
  );
};

export default ProductionPathFinalReport;
