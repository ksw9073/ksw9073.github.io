// public 파일 경로에 배포 base('/' 또는 '/web/')를 붙임
export const asset = (path) => `${import.meta.env.BASE_URL}${path}`;
