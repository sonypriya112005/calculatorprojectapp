
// A simple safe math evaluator using Function constructor as a fallback
// In a production app, we would use mathjs, but for this demo, we'll implement a robust regex-based evaluator
export const evaluateExpression = (expr: string): string => {
  try {
    // Basic sanitization
    let sanitized = expr
      .replace(/×/g, '*')
      .replace(/÷/g, '/')
      .replace(/π/g, 'Math.PI')
      .replace(/e/g, 'Math.E')
      .replace(/\^/g, '**')
      .replace(/sin\(/g, 'Math.sin(')
      .replace(/cos\(/g, 'Math.cos(')
      .replace(/tan\(/g, 'Math.tan(')
      .replace(/log\(/g, 'Math.log10(')
      .replace(/ln\(/g, 'Math.log(')
      .replace(/sqrt\(/g, 'Math.sqrt(');

    // Using a safer evaluation approach
    // We only allow math characters and Math.* functions
    if (/[^0-9+\-*/.()MathPIE\s]/.test(sanitized.replace(/Math\.[a-z0-9]+/gi, ''))) {
        throw new Error("Invalid characters");
    }

    const result = new Function(`return ${sanitized}`)();
    
    if (isNaN(result) || !isFinite(result)) return "Error";
    
    // Format large or small numbers
    const strResult = result.toString();
    return strResult.length > 12 ? result.toPrecision(8) : strResult;
  } catch (err) {
    return "Error";
  }
};
