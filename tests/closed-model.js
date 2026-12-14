import { buildThresholds } from '../utils/config/thresholds.js';
import { setupTest, ecommerceFlow } from '../utils/flow/ecommerce-flow.js';
// import { buildSummary } from '../utils/helpers/summary.js';
import { closedModelScenario } from '../utils/scenarios/closed-model.js';

export const options = {
  scenarios: { modelo_fechado: closedModelScenario() },
  thresholds: buildThresholds(),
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
