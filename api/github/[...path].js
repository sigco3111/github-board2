// api/github/[...path].js - Vercel 서버리스 함수
// Node.js 18 이상에서는 fetch가 기본 제공되지만, 이전 버전에서는 node-fetch 패키지가 필요함
import fetch from 'node-fetch';

export default async function handler(req, res) {
  // CORS 헤더 설정
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization');
  
  // OPTIONS 요청 처리
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  
  // path 파라미터 가져오기
  const { path } = req.query;
  
  // path가 없는 경우 처리
  if (!path) {
    return res.status(400).json({ error: 'Path parameter is required' });
  }
  
  const apiPath = Array.isArray(path) ? path.join('/') : path;
  const githubUrl = `https://api.github.com/${apiPath}`;
  
  console.log(`GitHub API 요청: ${githubUrl}`);
  
  // 요청 헤더 설정
  const headers = {
    'User-Agent': 'GitHub-Dashboard-App/1.0',
    'Accept': 'application/vnd.github.v3+json',
  };
  
  // Authorization 헤더가 있으면 전달
  if (req.headers.authorization) {
    headers['Authorization'] = req.headers.authorization;
  }
  
  try {
    // GitHub API 요청
    const response = await fetch(githubUrl, {
      method: req.method,
      headers: headers,
      body: req.method !== 'GET' && req.method !== 'HEAD' ? JSON.stringify(req.body) : undefined,
    });
    
    // GitHub API 응답 헤더 복사
    const responseHeaders = response.headers;
    if (responseHeaders) {
      for (const [key, value] of Object.entries(Object.fromEntries(responseHeaders.entries()))) {
        if (value) {
          res.setHeader(key, value);
        }
      }
    }
    
    // 응답 데이터 반환
    const data = await response.text();
    
    // 응답 로깅
    console.log(`GitHub API 응답 상태 코드: ${response.status}`);
    
    return res.status(response.status).send(data);
  } catch (error) {
    console.error(`GitHub API 요청 오류: ${error.message}`);
    return res.status(500).json({ error: `GitHub API 요청 처리 중 오류가 발생했습니다: ${error.message}` });
  }
}