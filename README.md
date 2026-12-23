# Lab 03 – SpeedRunEthereum, Challenge 0–5

Bài làm cá nhân môn Blockchain và ứng dụng. Mỗi thư mục là một project [Scaffold-ETH 2](https://scaffoldeth.io) (Hardhat + Next.js) độc lập, tạo từ mã khởi đầu chính thức của [SpeedRunEthereum](https://speedrunethereum.com).

| # | Challenge | Phần đã làm |
| - | --------- | ----------- |
| 0 | [Tokenization](challenge-0-tokenization) | [YourCollectible.sol](challenge-0-tokenization/packages/hardhat/contracts/YourCollectible.sol): NFT ERC-721 (contract có sẵn trong đề) |
| 1 | [Crowdfunding](challenge-1-crowdfunding) | [CrowdFund.sol](challenge-1-crowdfunding/packages/hardhat/contracts/CrowdFund.sol): góp vốn, hoàn tiền, deadline và threshold |
| 2 | [Token Vendor](challenge-2-token-vendor) | [YourToken.sol](challenge-2-token-vendor/packages/hardhat/contracts/YourToken.sol), [Vendor.sol](challenge-2-token-vendor/packages/hardhat/contracts/Vendor.sol): mua và bán lại ERC-20 |
| 3 | [Dice Game](challenge-3-dice-game) | [RiggedRoll.sol](challenge-3-dice-game/packages/hardhat/contracts/RiggedRoll.sol): đoán trước số "ngẫu nhiên" on-chain |
| 4 | [DEX](challenge-4-dex) | [DEX.sol](challenge-4-dex/packages/hardhat/contracts/DEX.sol): AMM `x * y = k`, phí 0,3% |
| 5 | [Oracles](challenge-5-oracles) | [WhitelistOracle](challenge-5-oracles/packages/hardhat/contracts/00_Whitelist/WhitelistOracle.sol), [StakingOracle](challenge-5-oracles/packages/hardhat/contracts/01_Staking/StakingOracle.sol), [OptimisticOracle](challenge-5-oracles/packages/hardhat/contracts/02_Optimistic/OptimisticOracle.sol) |

## Chạy một challenge

Cần Node.js >= 22.13 và Yarn (`corepack enable`).

```sh
cd challenge-1-crowdfunding
yarn install
yarn test      # chạy test của challenge

yarn chain     # terminal 1: blockchain local
yarn deploy    # terminal 2: deploy contract
yarn start     # terminal 3: giao diện tại http://localhost:3000
```

## Deploy lên Sepolia

```sh
cd challenge-0-tokenization && yarn install && yarn generate   # tạo ví deployer, tự đặt mật khẩu keystore
yarn account                                                   # xem địa chỉ ví, rồi nạp khoảng 0.05 Sepolia ETH
cd ..
echo 'ETHERSCAN_API_KEY=...' > .env                            # key miễn phí tạo trên etherscan.io, git bỏ qua file này
FRONTEND_ADDRESS=0x... ./deploy-sepolia.sh                     # deploy + verify cả 6 challenge
```

Ví deployer dùng chung cho cả 6 project. `./deploy-sepolia.sh 3 4` chỉ chạy challenge 3 và 4. Script cũng chuyển frontend sang Sepolia. Sau đó đưa cả 6 giao diện lên Vercel:

```sh
(cd challenge-0-tokenization && yarn vercel:login)
for d in challenge-*/; do (cd "$d" && yarn vercel --prod --yes --project "lab3-${d%/}"); done
```

Key Alchemy và Etherscan dùng chung của Scaffold-ETH không còn hoạt động, nên các project dùng RPC công khai cho Sepolia (đổi bằng `SEPOLIA_RPC_URL`).

Biến tùy chọn:

- `FRONTEND_ADDRESS` (challenge 2, 3, 4): ví dùng trên giao diện, nhận quyền owner hoặc token. Mặc định là ví deployer.
- `INIT_LIQUIDITY` (challenge 4): số ETH và BAL nạp ban đầu cho DEX. Mặc định 5, script Sepolia dùng 0.01.
- `DICE_FUNDING` (challenge 3): số ETH nạp cho DiceGame. Mặc định 0.05, script Sepolia dùng 0.01.
