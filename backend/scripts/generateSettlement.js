
const fs = require("fs");

const output = fs.createWriteStream("settlement-50000.csv");

output.write("paymentId,amount,currency,status,settledOn\n");

for (let i = 1; i <= 50000; i++) {
  output.write(
    `${i},49900,INR,succeeded,2026-12-23\n`
  );
}

output.end(() => {
  console.log("Generated 50,000 settlement records");
});