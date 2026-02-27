const config = {
    "config_jwt": {
        secret: 'nodeRestApi',
        tokenLife: '7d',
        refreshTokenSecret: 'nodeRestApiRefresh',
        refreshTokenLife: '15d'
    },
    server: {
        port: 4002
    }
}



module.exports = config;