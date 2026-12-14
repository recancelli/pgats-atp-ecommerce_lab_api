import { buildThresholds } from '../utils/config/thresholds.js';
import { setupTest, ecommerceFlow } from '../utils/flow/ecommerce-flow.js';
// import { buildSummary } from '../utils/helpers/summary.js';
import { openModelScenario } from '../utils/scenarios/open-model.js';

export const options = {
  scenarios: { modelo_aberto: openModelScenario() },
  thresholds: {
    ...buildThresholds(),
    dropped_iterations: ['count==0'],
  },
};

export function setup() {
  return setupTest();
}

export default function (data) {
  ecommerceFlow(data);
}

// export function handleSummary(data) {
//   return buildSummary(data, 'closed-model');
// }
