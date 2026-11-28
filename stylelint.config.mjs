export default {
  extends: ['stylelint-config-standard'],
  rules: {
    'custom-property-pattern': null,
    'selector-class-pattern': null,
    'declaration-empty-line-before': 'never',
    'custom-property-empty-line-before': 'never',
    'rule-empty-line-before': [
      'always-multi-line',
      { except: ['first-nested'], ignore: ['after-comment'] },
    ],
  },
};
