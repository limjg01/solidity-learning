import "dotenv/config";
import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-toolbox";
import "@nomiclabs/hardhat-vyper";

const config: HardhatUserConfig = {
    solidity: {
        version: "0.8.28",
        settings: {
            evmVersion: "paris",
        },
    },

    vyper: {
        version: "0.3.8",
    },

    networks: {
        kairos: {
            url: "https://public-en-kairos.node.kaia.io",
            chainId: 1001,
            accounts: process.env.PRIVATE_KEY
                ? [process.env.PRIVATE_KEY]
                : [],
        },
    },
};

export default config;
