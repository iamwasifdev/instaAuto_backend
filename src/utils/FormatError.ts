import { ZodError } from 'zod'; // <--- Import this!

// 1. Tell TS that 'error' is a ZodError
export const formatZodError = (error: ZodError): Record<string, string> => {
  const errors: Record<string, string> = {};

  // Now TypeScript knows 'error' has an .errors array
  error.issues.forEach((issue) => {
    
    // Zod paths can be numbers (arrays) or strings. 
    // We force it to string for our simple use case.
    const fieldName = String(issue.path[0]); 
    
    errors[fieldName] = issue.message;
  });

  return errors;
};