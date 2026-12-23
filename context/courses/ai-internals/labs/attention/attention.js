// Two tokens, two coordinates. Rows are queries, columns are keys.
const Attention = (() => {
  function rotate([x,y], angle) {
    const cos = Math.cos(angle), sin = Math.sin(angle);
    return [x*cos - y*sin, x*sin + y*cos];
  }
  function softmax(row) {
    const max = Math.max(...row);
    if (!Number.isFinite(max)) throw new RangeError('No available key');
    const exp = row.map(x => Math.exp(x-max));
    const sum = exp.reduce((a,b) => a+b,0);
    return exp.map(x => x/sum);
  }
  function mix(values, weights) {
    return values[0].map((_,j) => values.reduce((acc,v,i) => acc + weights[i]*v[j],0));
  }
  function project([a,b]) {
    return {q:[b,a], k:[1.56*a,b], v:[8*a+4*b,4*b]};
  }
  function calculate({inputs=[[1,0],[0,1]], angle=0, causal=true, scale=true,
      query, neighbor, field=false, scores, manual}={}) {
    const tokens = inputs.map(project);
    if (field) {
      tokens[0].k = [1.56,2];
      tokens[0].v = [0,8];
    }
    if (query) tokens[1].q = query;
    if (neighbor) tokens[0].v = neighbor;
    const turn = (v,i) => rotate(v,i*angle*Math.PI/180);
    const k = tokens.map((t,i) => turn(t.k,i));
    const v = tokens.map(t => t.v);
    function head(sign) {
      const q = tokens.map((t,i) => turn(t.q.map(x => sign*x),i));
      const raw = q.map(([a,b]) => k.map(([x,y]) => a*x+b*y));
      const logits = raw.map((row,i) => row.map((x,j) =>
        causal && j>i ? -Infinity : x/(scale ? Math.sqrt(2) : 1)));
      if (scores) logits[1] = scores;
      const weights = logits.map(softmax);
      if (manual !== undefined) weights[1] = [manual,1-manual];
      return {q,raw,logits,weights,output:weights.map(w => mix(v,w))};
    }
    const a = head(1), b = head(-1);
    // For the two-head exercise each V has only its first component.
    const concat = [a.output[1][0], b.output[1][0]];
    const [x,y] = concat;
    return {a,b,k,v,concat,projected:[(x+y)/2,x-y]};
  }
  return {calculate, softmax, mix, project};
})();
if (typeof module !== 'undefined') module.exports = Attention;
