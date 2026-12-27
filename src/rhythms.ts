/** Speed and size of the drawn signal. Generated in the browser, never recorded data. */
export const rhythms = { raw: [1, 1], alpha: [0.75, 1.1], beta: [2.4, 0.6], noise: [3, 1.2], flat: [0.6, 0.05] } as const
export type Rhythm = keyof typeof rhythms
