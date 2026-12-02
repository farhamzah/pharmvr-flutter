import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { apiClient } from '../../services/api/apiClient';

type VerificationData = {
    valid: boolean;
    certificate_id?: string;
    certificate_type?: string;
    title?: string;
    status?: string;
    issued_at?: string;
    learner_name?: string;
    production_path_title?: string;
    completed_scenes?: number;
    total_scenes?: number;
};

type VerificationState =
    | { phase: 'loading' }
    | { phase: 'valid'; data: VerificationData }
    | { phase: 'invalid'; message: string }
    | { phase: 'error'; message: string };

const formatDate = (iso?: string): string => {
    if (!iso) return '—';
    try {
        return new Date(iso).toLocaleDateString('id-ID', { dateStyle: 'long' });
    } catch {
        return iso;
    }
};

const badgeStyle = (valid: boolean): React.CSSProperties => ({
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    padding: '6px 14px',
    borderRadius: '999px',
    fontWeight: 800,
    fontSize: '13px',
    background: valid ? '#dcfce7' : '#fee2e2',
    color: valid ? '#166534' : '#991b1b',
    marginBottom: '20px',
});

const CertificateVerificationPage: React.FC = () => {
    const { certificateId } = useParams<{ certificateId: string }>();
    const navigate = useNavigate();
    const [state, setState] = useState<VerificationState>({ phase: 'loading' });

    useEffect(() => {
        if (!certificateId) {
            setState({ phase: 'invalid', message: 'No certificate ID provided.' });
            return;
        }

        let cancelled = false;

        const verify = async () => {
            try {
                const res = await apiClient.request(
                    `/public/certificates/${encodeURIComponent(certificateId)}/verify`,
                    { method: 'GET' }
                ) as { success: boolean; data: VerificationData; message?: string } | null;

                if (cancelled) return;

                if (res?.success && res.data?.valid) {
                    setState({ phase: 'valid', data: res.data });
                } else {
                    setState({ phase: 'invalid', message: res?.message ?? 'Certificate not found or invalid.' });
                }
            } catch (err: unknown) {
                if (cancelled) return;
                const msg = err instanceof Error ? err.message : 'Unable to verify certificate. Please try again.';
                setState({ phase: 'error', message: msg });
            }
        };

        void verify();
        return () => { cancelled = true; };
    }, [certificateId]);

    const pageStyle: React.CSSProperties = {
        minHeight: '100vh',
        background: '#eef3f7',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif',
    };

    const cardStyle: React.CSSProperties = {
        background: '#ffffff',
        border: '1px solid #d8e0e7',
        borderRadius: '16px',
        padding: '36px',
        maxWidth: '560px',
        width: '100%',
        boxShadow: '0 12px 32px rgba(15,36,56,0.10)',
    };

    const rowStyle: React.CSSProperties = {
        display: 'flex',
        justifyContent: 'space-between',
        padding: '10px 0',
        borderBottom: '1px solid #f1f5f9',
        fontSize: '14px',
    };

    return (
        <div style={pageStyle}>
            <div style={cardStyle}>
                <div style={{ fontSize: '13px', fontWeight: 900, letterSpacing: '0.1em', color: '#0f91b8', textTransform: 'uppercase', marginBottom: '4px' }}>
                    PharmVR
                </div>
                <h1 style={{ fontSize: '22px', fontWeight: 800, color: '#0f2438', margin: '0 0 20px' }}>
                    Certificate Verification
                </h1>

                {state.phase === 'loading' && (
                    <p style={{ color: '#64748b' }}>Verifying certificate...</p>
                )}

                {state.phase === 'valid' && (
                    <>
                        <div style={badgeStyle(true)}>✓ Certificate Valid</div>
                        {([
                            ['Certificate ID', state.data.certificate_id],
                            ['Learner', state.data.learner_name],
                            ['Training Path', state.data.production_path_title],
                            ['Scenes Completed', `${state.data.completed_scenes} / ${state.data.total_scenes}`],
                            ['Status', state.data.status?.toUpperCase()],
                            ['Issued', formatDate(state.data.issued_at)],
                        ] as [string, string | undefined][]).map(([label, value]) => (
                            <div key={label} style={rowStyle}>
                                <span style={{ color: '#64748b', fontWeight: 600 }}>{label}</span>
                                <span style={{ color: '#0f2438', fontWeight: 700, textAlign: 'right', maxWidth: '60%' }}>{value ?? '—'}</span>
                            </div>
                        ))}
                    </>
                )}

                {(state.phase === 'invalid' || state.phase === 'error') && (
                    <>
                        <div style={badgeStyle(false)}>
                            ✗ {state.phase === 'invalid' ? 'Certificate Not Found' : 'Verification Error'}
                        </div>
                        <p style={{ color: '#64748b', fontSize: '14px' }}>{state.message}</p>
                    </>
                )}

                <button
                    style={{ marginTop: '24px', padding: '10px 20px', background: '#0f2438', color: '#ffffff', border: 'none', borderRadius: '8px', fontWeight: 700, cursor: 'pointer', fontSize: '14px' }}
                    onClick={() => navigate('/login')}
                >
                    Back to PharmVR
                </button>
            </div>
        </div>
    );
};

export default CertificateVerificationPage;
