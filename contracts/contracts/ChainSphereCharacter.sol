// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {ERC721} from "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import {Base64} from "@openzeppelin/contracts/utils/Base64.sol";
import {Strings} from "@openzeppelin/contracts/utils/Strings.sol";

/// @notice Free testnet game character, one mint per address. Fully on-chain metadata.
contract ChainSphereCharacter is ERC721 {
    uint256 public totalMinted;
    mapping(address => bool) public hasMinted;

    error AlreadyMinted();

    constructor() ERC721("ChainSphere Character", "CSC") {}

    function mint() external returns (uint256 id) {
        if (hasMinted[msg.sender]) revert AlreadyMinted();
        hasMinted[msg.sender] = true;
        id = ++totalMinted;
        _safeMint(msg.sender, id);
    }

    function tokenURI(uint256 id) public view override returns (string memory) {
        _requireOwned(id);
        string[3] memory roles = ["Builder", "Explorer", "Guardian"];
        string memory role = roles[id % 3];
        string memory svg = string.concat(
            '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><rect width="300" height="300" fill="#7c3aed"/><text x="150" y="160" fill="#fff" font-size="28" text-anchor="middle">',
            role, " #", Strings.toString(id), "</text></svg>"
        );
        bytes memory json = abi.encodePacked(
            '{"name":"ChainSphere ', role, " #", Strings.toString(id),
            '","description":"Testnet game character with no monetary value.","image":"data:image/svg+xml;base64,',
            Base64.encode(bytes(svg)), '"}'
        );
        return string.concat("data:application/json;base64,", Base64.encode(json));
    }
}
