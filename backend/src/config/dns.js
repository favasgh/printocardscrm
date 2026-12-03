import dns from 'dns';

// Windows ISP/IPv6 routers often refuse Node's c-ares SRV lookups for mongodb+srv:// URIs.
// Switching DNS servers to public resolvers fixes querySrv ECONNREFUSED on Windows.
if (process.platform === 'win32') {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
}
