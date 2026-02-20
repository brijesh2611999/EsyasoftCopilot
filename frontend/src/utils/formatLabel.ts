/**
 * Format a label by replacing underscores with spaces and capitalizing each word
 * @param label - The label string to format (e.g., "kwh_total", "customer_name")
 * @returns Formatted label (e.g., "Kwh Total", "Customer Name")
 */
export const formatLabel = (label: string): string => {
  return label
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
};
