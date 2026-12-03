export default {
  ...(process.env.PLANNER_STATIC_EXPORT === '1' && { output: 'export' }),
  devIndicators: false,
};
