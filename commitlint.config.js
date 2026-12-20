module.exports = {
    extends: ['@commitlint/config-conventional'],
    rules: {
        'type-enum': [
            2,
            'always',
            ['feat', 'fix', 'test', 'refactor', 'docs', 'chore', 'ci', 'build', 'perf', 'revert'],
        ],
        'type-case': [2, 'always', 'lower-case'],
        'subject-case': [0],
        'subject-empty': [2, 'never'],
        'subject-full-stop': [2, 'never'],
        'header-max-length': [2, 'always', 100],
        'scope-case': [2, 'always', 'lower-case'],
    },
};
