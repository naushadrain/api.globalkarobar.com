const validateArray = (array: any[], fieldName: string) => {
  if (!array || !Array.isArray(array)) {
    throw new Error(`${fieldName} is required and must be a non-empty array`);
  }
};

const calculateTotalAmount = (items: any[], field: string) => {
  return items.reduce((acc, item) => acc + (item?.[field] || 0), 0);
};

const calculateSalary = (totalSalary:any, totalDays:any, totalLeave:any) => {
  const salaryPerDay = totalSalary / totalDays;
  const totalWorkingDays = totalDays - totalLeave;
  return {
    totalWorkingDays,
    releaseAbleSalary: totalWorkingDays * salaryPerDay,
  };
};

function calculateIncomeTax(income: number): { totalTax: number; breakdown: { range: string; rate: number; taxAmount: number }[] } { 
    const taxBrackets = [
      { limit: 50000, rate: 0.01 },
      { limit: 66666.67, rate: 0.10 },
      { limit: 91666.67, rate: 0.20 },
      { limit: 166666.67, rate: 0.30 },
      { limit: 416666.67, rate: 0.36 },
      { limit: Infinity, rate: 0.39 },
    ];
  
    let tax = 0;
    let previousLimit = 0;
    let breakdown: { range: string; rate: number; taxAmount: number }[] = [];

    for (const bracket of taxBrackets) {
      if (income > previousLimit) {
        const taxableAmount = Math.min(income, bracket.limit) - previousLimit;
        const taxAmount = taxableAmount * bracket.rate;
        tax += taxAmount;
        breakdown.push({ range: `${previousLimit + 1} - ${bracket.limit}`, rate: bracket.rate * 100, taxAmount });
        previousLimit = bracket.limit;
      } else {
        break;
      }
    }
    return { totalTax: tax, breakdown };
  }
  export {
    calculateIncomeTax,
    validateArray,
    calculateTotalAmount,
    calculateSalary
}
 

  