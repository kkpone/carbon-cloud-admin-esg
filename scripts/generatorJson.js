/*
 * @@description:
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-08-30 17:45:16
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2022-12-29 16:03:11
 */
const { exec } = require('child_process');

// 文档地址 https://operation-test.carbonstop.net/swagger-ui/index.html#/%E5%9B%A0%E5%AD%90%E6%90%9C%E7%B4%A2%E8%AE%B0%E5%BD%95%E7%AE%A1%E7%90%86
const javaServerHost = 'https://operation-dev.carbonstop.net';
const javaServers = ['/v3/api-docs'];

console.log(
  '===================sdk building ... =============================',
);
console.log('||');
console.log(`|| server using  ${javaServerHost}  ||`);
console.log('||');
console.log(
  '===================sdk building ... =============================',
);

javaServers.forEach(api => {
  const serverName = api.split('/')[1];
  console.log(
    `=================${serverName} server start======================`,
  );
  console.log('||');
  console.log(`|| server using  ${javaServerHost}  ||`);
  console.log('||');
  console.log('|| ', serverName, 'is building ...');
  exec(
    `java -jar ./openapi-generator-cli.jar generate -g typescript-axios  -i ${
      javaServerHost + api
    } -o ./src/sdks/java/${serverName}  -t ./typescript-axios  --skip-validate-spec  --additional-properties supportsES6=true,nullSafeAdditionalProps=true,withSeparateModelsAndApi=true,modelPackage=models,apiPackage=apis`,
    {},
    error => {
      console.log(serverName, 'build finish with error: --', error); // 一个 AbortError

      console.log('||');
      console.log(
        `=================${serverName} server end======================`,
      );
    },
  );
});
