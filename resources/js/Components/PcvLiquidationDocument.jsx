import React from 'react';

export default function PcvLiquidationDocument({ documentData }) {
    const formatPcvDate = (dateValue) => {
        if (!dateValue) return '';
        const date = new Date(dateValue);
        if (Number.isNaN(date.getTime())) return dateValue;
        return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    };

    const formatPeso = (value) => {
        const amount = Number(value);
        return Number.isFinite(amount) ? `₱${amount.toFixed(2)}` : '';
    };

    const isLiquidatedStatus = String(documentData?.status || '').toLowerCase() === 'liquidated';
    const sectionDLiquidationDate = isLiquidatedStatus ? formatPcvDate(documentData?.updated_at || '') : '';

    return (
        <div style={{ border: '2px solid #111827', minHeight: '100%', marginTop: '16px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr' }}>
                <div style={{ padding: '10px', borderRight: '1px solid #111827' }}>
                    <div style={{ textAlign: 'center', fontWeight: '700', fontSize: '16px' }}>PETTY CASH VOUCHER</div>
                    <div style={{ marginTop: '6px' }}><strong>Entity Name:</strong> <span style={{ fontWeight: 700 }}>{documentData?.entity_name || ''}</span></div>
                    <div style={{ marginTop: '4px' }}><strong>Fund Cluster:</strong> <span style={{ fontWeight: 700, display: 'inline-block', minWidth: '180px', textAlign: 'center' }}>{documentData?.fund_cluster || ''}</span></div>
                </div>
                <div style={{ padding: '10px', textAlign: 'center' }}>
                    <div><strong>No.:</strong> <span style={{ fontWeight: 700, display: 'inline-block', textAlign: 'center' }}>{documentData?.pcv_no || ''}</span></div>
                    <div style={{ marginTop: '6px' }}><strong>Date:</strong> <span style={{ fontWeight: 700, display: 'inline-block', minWidth: '120px', textAlign: 'center' }}>{formatPcvDate(documentData?.pcv_date || documentData?.submitted_at)}</span></div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', borderTop: '1px solid #111827' }}>
                <div style={{ padding: '10px', borderRight: '1px solid #111827' }}>
                    <div><span>Payee/Office:</span> <span style={{ fontWeight: 700 }}>{documentData?.payee_office || ''}</span></div>
                    <div style={{ marginTop: '4px' }}><span>Address:</span> <span style={{ fontWeight: 700 }}>{documentData?.address || ''}</span></div>
                </div>
                <div style={{ padding: '10px' }}>
                    <div><span>Responsibility Center Code:</span></div>
                    <div style={{ marginTop: '4px', fontWeight: 700 }}>{documentData?.responsibility_center_code || ''}</div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', borderTop: '1px solid #111827' }}>
                <div style={{ padding: '10px', borderRight: '1px solid #111827', textAlign: 'center' }}>
                    <div style={{ fontStyle: 'italic', fontWeight: '700' }}>I. To be filled out upon request</div>
                </div>
                <div style={{ padding: '10px', textAlign: 'center' }}>
                    <div style={{ fontStyle: 'italic', fontWeight: '700' }}>II. To be filled out upon liquidation</div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', borderTop: '2px solid #111827' }}>
                <div style={{ borderRight: '1px solid #111827', position: 'relative' }}>
                    <div
                        style={{
                            position: 'absolute',
                            top: 0,
                            bottom: 0,
                            left: '66.6667%',
                            width: '1px',
                            backgroundColor: '#111827',
                            pointerEvents: 'none',
                        }}
                    />
                    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', borderBottom: '1px solid #111827' }}>
                        <div style={{ padding: '8px', fontWeight: '700', textAlign: 'center' }}>Particulars</div>
                        <div style={{ padding: '8px', fontWeight: '700', textAlign: 'center' }}>Amount</div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', minHeight: '44px' }}>
                        <div style={{ padding: '6px 8px', fontWeight: 700, textAlign: 'center' }}>{(documentData?.particulars || [])[0] || ''}</div>
                        <div style={{ padding: '6px 8px', textAlign: 'center' }}>
                            <span style={{ fontWeight: 700 }}>{formatPeso((documentData?.amounts || [])[0])}</span>
                        </div>
                    </div>
                </div>
                <div style={{ padding: '12px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', rowGap: '18px', columnGap: '16px', alignItems: 'center', textAlign: 'center' }}>
                        <div style={{ fontWeight: '700' }}>Total Amount Granted</div>
                        <div style={{ fontWeight: 700, textAlign: 'center' }}>{formatPeso(documentData?.total_amount_granted)}</div>
                        <div style={{ fontWeight: '700' }}>Total Amount Paid per OR/Invoice No.</div>
                        <div style={{ fontWeight: 700, textAlign: 'center' }}>{formatPeso(documentData?.or_invoice_no)}</div>
                        <div style={{ fontWeight: '700', textAlign: 'center' }}>Amount Refunded/(Reimbursed)</div>
                        <div style={{ fontWeight: 700, textAlign: 'center' }}>{formatPeso(documentData?.amount_refunded)}</div>
                    </div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', borderTop: '1px solid #111827' }}>
                <div style={{ padding: '10px', borderRight: '1px solid #111827', textAlign: 'center', minHeight: '170px' }}>
                    <div style={{ textAlign: 'left' }}><strong>A</strong> Requested by:</div>
                    <div style={{ marginTop: '24px', textAlign: 'center' }}>
                        <div style={{ fontWeight: '700' }}>{documentData?.requested_by_name || ''}</div>
                        <div style={{ fontSize: '12px' }}>Name of Requestor</div>
                    </div>
                    <div style={{ marginTop: '16px', textAlign: 'left' }}><strong>Approved by:</strong></div>
                    <div style={{ marginTop: '24px', textAlign: 'center' }}>
                        <div style={{ fontWeight: '700' }}>{documentData?.approved_by_name || ''}</div>
                        <div style={{ fontSize: '12px' }}>Name of Immediate Supervisor</div>
                    </div>
                </div>
                <div style={{ padding: '10px', display: 'flex', flexDirection: 'column', minHeight: '170px' }}>
                    <div><strong>C</strong></div>
                    <div style={{ marginTop: '14px' }}>{(documentData?.returned_refund === true || Number(documentData?.amount_refunded || 0) > 0) ? '☑' : '☐'} Received Refund</div>
                    <div style={{ marginTop: '14px' }}>
                        {(documentData?.reimbursement_paid === true || (Number(documentData?.amount_refunded || 0) <= 0 && isLiquidatedStatus)) ? '☑' : '☐'} Reimbursement Paid
                    </div>
                    <div style={{ marginTop: '64px', textAlign: 'center' }}>
                        <div style={{ fontWeight: '700', display: 'block', textAlign: 'center', margin: '0 auto' }}>{documentData?.petty_cash_custodian_name || documentData?.paid_by_name || documentData?.approved_by_name || ''}</div>
                        <div style={{ fontSize: '12px' }}>Petty Cash Custodian</div>
                    </div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', borderTop: '1px solid #111827' }}>
                <div style={{ padding: '10px', borderRight: '1px solid #111827', display: 'flex', flexDirection: 'column', minHeight: '180px' }}>
                    <div><strong>B</strong> Paid by:</div>
                    <div style={{ marginTop: '34px', textAlign: 'center' }}>
                        <div style={{ fontWeight: '700', display: 'block', textAlign: 'center', margin: '0 auto' }}>{documentData?.petty_cash_custodian_name || documentData?.paid_by_name || documentData?.approved_by_name || ''}</div>
                        <div style={{ fontSize: '12px' }}>Petty Cash Custodian</div>
                    </div>
                    <div style={{ marginTop: '22px', textAlign: 'left' }}><strong>Cash Received by:</strong></div>
                    <div style={{ marginTop: 'auto', paddingTop: '8px', textAlign: 'center' }}>
                        <div style={{ fontWeight: '700', marginBottom: '4px' }}>{documentData?.cash_received_by || documentData?.payee_name || ''}</div>
                        <div style={{ borderTop: '1px solid #111827', margin: '0 60px' }}></div>
                        <div style={{ fontSize: '12px', marginTop: '4px' }}>Payee</div>
                        <div style={{ marginTop: '10px', textAlign: 'center' }}><strong>Date:</strong> <span style={{ fontWeight: 700, display: 'inline-block', minWidth: '110px', textAlign: 'center' }}>{formatPcvDate(documentData?.payee_date)}</span></div>
                    </div>
                </div>
                <div style={{ padding: '10px', display: 'flex', flexDirection: 'column', minHeight: '180px' }}>
                    <div><strong>D</strong></div>
                    <div style={{ marginTop: '14px' }}>{(documentData?.liquidation_submitted === true || isLiquidatedStatus) ? '☑' : '☐'} Liquidation Submitted</div>
                    <div style={{ marginTop: '14px' }}>{(documentData?.reimbursement_received === true || isLiquidatedStatus) ? '☑' : '☐'} Reimbursement Received by:</div>
                    <div style={{ marginTop: 'auto', paddingTop: '8px', textAlign: 'center' }}>
                        {isLiquidatedStatus ? (
                            <>
                                <div style={{ fontWeight: '700', marginBottom: '4px' }}>{documentData?.payee_name || documentData?.cash_received_by || ''}</div>
                                <div style={{ borderTop: '1px solid #111827', margin: '0 60px' }}></div>
                                <div style={{ fontSize: '12px', marginTop: '4px' }}>Payee</div>
                                {sectionDLiquidationDate ? (
                                    <div style={{ marginTop: '10px', textAlign: 'center' }}><strong>Date:</strong> <span style={{ fontWeight: 700, display: 'inline-block', minWidth: '110px', textAlign: 'center' }}>{sectionDLiquidationDate}</span></div>
                                ) : (
                                    <div style={{ marginTop: '10px', minHeight: '18px' }}></div>
                                )}
                            </>
                        ) : (
                            <div style={{ minHeight: '86px' }}></div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
