export const thresholds=Object.freeze({"2026/27":29385,"2027/28":29385,"2028/29":29385,"2029/30":29385});
export function plan2(income,payroll=0,year='2026/27'){
 if(!Object.hasOwn(thresholds,year)||!Number.isFinite(income)||!Number.isFinite(payroll)||payroll<0)throw new RangeError('Invalid input or unsupported tax year');
 return Math.max(0,Math.floor(Math.max(0,income-thresholds[year])*9/100)-payroll);
}
