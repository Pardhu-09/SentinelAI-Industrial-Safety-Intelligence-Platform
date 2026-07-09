"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CaseModel = void 0;
const mongoose_1 = require("mongoose");
const CaseSchema = new mongoose_1.Schema({
    user: { type: String, required: true, index: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    status: { type: String, required: true, enum: ['INVESTIGATING', 'RESOLVED', 'CLOSED'], default: 'INVESTIGATING' },
    riskScore: { type: Number, required: true, min: 0, max: 100 },
    threatType: { type: String, required: true, enum: ['digital_arrest', 'vishing', 'phishing', 'banking_fraud'] },
    evidence: [{ type: String }],
    timeline: [{
            timestamp: { type: String, required: true },
            title: { type: String, required: true },
            description: { type: String, required: true },
            tag: { type: String, required: true }
        }],
    callerDetails: {
        name: { type: String },
        phone: { type: String },
        location: { type: String },
        allegedAuthority: { type: String }
    },
    connections: [{
            source: { type: String, required: true },
            target: { type: String, required: true },
            relationship: { type: String, required: true }
        }]
}, {
    timestamps: true
});
exports.CaseModel = (0, mongoose_1.model)('Case', CaseSchema);
exports.default = exports.CaseModel;
