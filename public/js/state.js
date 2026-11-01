// Shared app state
export const state = {
  type: 'posts',   // 'posts' | 'comments'
  query: null,     // current search filters
  cursor: null,    // timestamp to continue paginating from
  items: [],
  done: false,     // no more pages
  loading: false,
  notice: null,    // error shown above the results
};
