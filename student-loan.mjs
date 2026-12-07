// Balance V3: pure student loan calculation, annual estimates in GBP.
// Thresholds are supplied by the caller from verified tax-year configuration.
export function studentLoan({income, plan='none', postgraduate=false, thresholds, payroll=0, postgraduatePayroll=0}) {
  if (!Number.isFinite(income) || income<0 || !Number.isFinite(payroll) || payroll<0 || !Number.isFinite(postgraduatePayroll) || postgraduatePayroll<0) throw new RangeError('Invalid income or repayments');
  function annual(key, rate) {
    const threshold=thresholds?.[key];
    if (!Number.isFinite(threshold) || threshold<0) throw new RangeError('Missing verified threshold: '+key);
    return Math.floor(Math.max(0,income-threshold)*rate);
  }
  if (!['none','1','2','4','5'].includes(plan)) throw new RangeError('Unknown plan');
  const undergraduate=plan==='none'?0:annual(plan,0.09);
  const pg=postgraduate?annual('postgraduate',0.06):0;
  return {undergraduate, postgraduate:pg, remaining:Math.max(0,undergraduate-payroll)+Math.max(0,pg-postgraduatePayroll)};
}
