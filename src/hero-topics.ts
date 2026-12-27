// What the six displays in the hero say. Every number comes from the linked project.
export type Item = { id: string; name: string; title: string; text: string; link: string; go: string }
export const items: Item[] = [
  { id: 'sec', name: 'Security', title: 'Attack detectors, tested twice', text: 'On a random split the best model scored 99%. On the official test file, which mixes in new kinds of attack, it scored 82%. I publish the second number too.', link: 'https://github.com/sheikhabdullah-dev/packetarium', go: 'See the code' },
  { id: 'sw', name: 'Software', title: 'A company website in 3D', text: 'I redesigned the site of XTREME, a security and energy company. It is live with 109 pages, and its products open into their parts as you scroll.', link: './work/xtreme/', go: 'Read the case study' },
  { id: 'ai', name: 'AI and data', title: 'A 99.5% score that was wrong', text: 'A popular heart disease file repeats its patients. With each one counted once, the best model scores 82.9%.', link: './work/mirrorbeat/', go: 'Read the case study' },
  { id: 'eeg', name: 'Brain signals', title: 'Fast brain ripples in epilepsy', text: 'I compared 80 to 250 Hz ripples in the sleep EEG of 30 patients. The difference between groups was not statistically significant. A study, not a diagnostic tool. The waves shown here are drawings.', link: './work/ripplecortex/', go: 'Read the case study' },
  { id: 'iot', name: 'IoT', title: 'IoT-based Smart Energy Meter System', text: 'It measures voltage and current, works out the power used and adds up the cost. A phone app shows the readings and can switch a load off. Built under my supervision, with calibration still to do.', link: './work/terravolt/', go: 'Read the case study' },
  { id: 'cloud', name: 'Cloud', title: 'One job on three machines', text: 'I linked three Azure machines and split the work between them. Six processes finished 3.44 times faster than one.', link: './work/nodeweaver/', go: 'Read the case study' },
]
