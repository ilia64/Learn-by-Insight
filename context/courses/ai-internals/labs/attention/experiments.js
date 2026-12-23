// Stable values for old bookmarks. Keep numbers independent of display order.
const experiments = {
  legacy: ["context-mixing", "softmax", "query-key", "value", "qkv-projections", "attention-scores", "attention-matrix", "attention-scaling", "causal-mask", "positional-encoding", "rope", "multi-head-attention", "output-projection", "attention-playground"],
  resolve(params) {
    return params.get('experiment') ?? this.legacy[Number(params.get('step')) - 1];
  }
};
if (typeof module !== 'undefined') module.exports = experiments;
