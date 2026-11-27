#!/bin/zsh
set -eu
cd -- "${0:A:h}/.."
if [[ "${1:-}" == "--r13-scoped-search" ]]; then
  export CC_APPROVED_CANDIDATE_PROJECT_REF=raiuyopzigtkorijzdrz
  export CC_CANDIDATE_ORIGIN=https://localhost:5343
  test_tls="${PWD:h}/r12-hosted-resume/tls"
  candidate_config=../../.env.local
else
  test_tls="${PWD:h}/tls"
  candidate_config=../../../.env.local
fi
export CC_CANDIDATE_PROJECT_REF=raiuyopzigtkorijzdrz
export CC_CANDIDATE_TEST_EMAIL_A=r12-note-erasure@example.com
export CC_CANDIDATE_TEST_OWNER_ID=9fa8bf0a-a077-4cc4-89cc-5831f37584e4
export CC_CANDIDATE_DB_CA='/Users/sam/Downloads/prod-ca-2021 (2).crt'
export CC_CANDIDATE_TLS_KEY="${test_tls}/localhost.key"
export CC_CANDIDATE_TLS_CERT="${test_tls}/localhost.crt"
export CC_ORIGINAL_PROJECT_REF="$(node --env-file="$candidate_config" -p 'process.env.CC_ORIGINAL_PROJECT_REF ?? ""')"
export CC_CANDIDATE_SESSION_KEY="$(openssl rand -hex 32)"
read -r 'CC_CANDIDATE_PUBLISHABLE_KEY?Paste the isolated project publishable key: '
read -rs 'CC_CANDIDATE_SERVER_KEY?Paste the isolated project secret key: '
printf '\n'
read -rs 'CC_CANDIDATE_DB_PASSWORD?Enter the isolated project database password: '
printf '\n'
export CC_CANDIDATE_PUBLISHABLE_KEY CC_CANDIDATE_SERVER_KEY CC_CANDIDATE_DB_PASSWORD
exec node tools/start-r12-isolated-preview.mjs "$@"
