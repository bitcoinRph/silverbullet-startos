import { VersionGraph } from '@start9labs/start-sdk'
import {
  current,
  v3_0_1_1,
  v3_0_1_0,
  v2_12_1_4,
  v2_12_1_3,
  v2_12_1_2,
  v2_12_1_1,
  v2_12_1_0,
  v2_10_0_0,
  v2_11_0_0,
  v2_9_0_0,
} from './current'

export const versionGraph = VersionGraph.of({
  current,
  other: [
    v3_0_1_1,
    v3_0_1_0,
    v2_9_0_0,
    v2_10_0_0,
    v2_11_0_0,
    v2_12_1_0,
    v2_12_1_1,
    v2_12_1_2,
    v2_12_1_3,
    v2_12_1_4,
  ],
})
