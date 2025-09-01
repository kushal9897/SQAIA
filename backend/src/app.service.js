"use strict";
var __esDecorate = (this && this.__esDecorate) || function (ctor, descriptorIn, decorators, contextIn, initializers, extraInitializers) {
    function accept(f) { if (f !== void 0 && typeof f !== "function") throw new TypeError("Function expected"); return f; }
    var kind = contextIn.kind, key = kind === "getter" ? "get" : kind === "setter" ? "set" : "value";
    var target = !descriptorIn && ctor ? contextIn["static"] ? ctor : ctor.prototype : null;
    var descriptor = descriptorIn || (target ? Object.getOwnPropertyDescriptor(target, contextIn.name) : {});
    var _, done = false;
    for (var i = decorators.length - 1; i >= 0; i--) {
        var context = {};
        for (var p in contextIn) context[p] = p === "access" ? {} : contextIn[p];
        for (var p in contextIn.access) context.access[p] = contextIn.access[p];
        context.addInitializer = function (f) { if (done) throw new TypeError("Cannot add initializers after decoration has completed"); extraInitializers.push(accept(f || null)); };
        var result = (0, decorators[i])(kind === "accessor" ? { get: descriptor.get, set: descriptor.set } : descriptor[key], context);
        if (kind === "accessor") {
            if (result === void 0) continue;
            if (result === null || typeof result !== "object") throw new TypeError("Object expected");
            if (_ = accept(result.get)) descriptor.get = _;
            if (_ = accept(result.set)) descriptor.set = _;
            if (_ = accept(result.init)) initializers.unshift(_);
        }
        else if (_ = accept(result)) {
            if (kind === "field") initializers.unshift(_);
            else descriptor[key] = _;
        }
    }
    if (target) Object.defineProperty(target, contextIn.name, descriptor);
    done = true;
};
var __runInitializers = (this && this.__runInitializers) || function (thisArg, initializers, value) {
    var useValue = arguments.length > 2;
    for (var i = 0; i < initializers.length; i++) {
        value = useValue ? initializers[i].call(thisArg, value) : initializers[i].call(thisArg);
    }
    return useValue ? value : void 0;
};
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
var __setFunctionName = (this && this.__setFunctionName) || function (f, name, prefix) {
    if (typeof name === "symbol") name = name.description ? "[".concat(name.description, "]") : "";
    return Object.defineProperty(f, "name", { configurable: true, value: prefix ? "".concat(prefix, " ", name) : name });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppService = void 0;
var common_1 = require("@nestjs/common");
var sdk_1 = require("@anthropic-ai/sdk");
var axios_1 = require("axios");
var AppService = function () {
    var _classDecorators = [(0, common_1.Injectable)()];
    var _classDescriptor;
    var _classExtraInitializers = [];
    var _classThis;
    var AppService = _classThis = /** @class */ (function () {
        function AppService_1() {
            // Initialize Anthropic client
            this.anthropic = new sdk_1.default({
                apiKey: process.env.ANTHROPIC_API_KEY,
            });
        }
        AppService_1.prototype.processQuery = function (query) {
            return __awaiter(this, void 0, void 0, function () {
                var tools, messages, response, extractedTicker, toolUse, name_1, input, id, stockData, finalResponse, error_1;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            _a.trys.push([0, 7, , 8]);
                            tools = [{
                                    name: 'get_stock_data',
                                    description: 'Fetch current stock price and information for a ticker symbol',
                                    input_schema: {
                                        type: 'object',
                                        properties: {
                                            ticker: {
                                                type: 'string',
                                                description: 'Stock ticker symbol (e.g., AAPL, TSLA, GOOGL)'
                                            }
                                        },
                                        required: ['ticker']
                                    }
                                }];
                            messages = [{
                                    role: 'user',
                                    content: query
                                }];
                            return [4 /*yield*/, this.anthropic.messages.create({
                                    model: 'claude-3-5-sonnet-20241022',
                                    max_tokens: 1024,
                                    tools: tools,
                                    messages: messages,
                                })];
                        case 1:
                            response = _a.sent();
                            extractedTicker = void 0;
                            _a.label = 2;
                        case 2:
                            if (!(response.stop_reason === 'tool_use')) return [3 /*break*/, 6];
                            toolUse = response.content.find(function (content) { return content.type === 'tool_use'; });
                            if (!(toolUse && toolUse.type === 'tool_use')) return [3 /*break*/, 5];
                            name_1 = toolUse.name, input = toolUse.input, id = toolUse.id;
                            if (!(name_1 === 'get_stock_data')) return [3 /*break*/, 5];
                            // Extract ticker for WebSocket subscription
                            extractedTicker = input.ticker;
                            return [4 /*yield*/, this.getStockData(input.ticker)];
                        case 3:
                            stockData = _a.sent();
                            // Add assistant message with tool use
                            messages.push({
                                role: 'assistant',
                                content: response.content
                            });
                            // Add tool result
                            messages.push({
                                role: 'user',
                                content: [{
                                        type: 'tool_result',
                                        tool_use_id: id,
                                        content: stockData
                                    }]
                            });
                            return [4 /*yield*/, this.anthropic.messages.create({
                                    model: 'claude-3-5-sonnet-20241022',
                                    max_tokens: 1024,
                                    tools: tools,
                                    messages: messages,
                                })];
                        case 4:
                            // Continue conversation with Anthropic
                            response = _a.sent();
                            _a.label = 5;
                        case 5: return [3 /*break*/, 2];
                        case 6:
                            finalResponse = response.content
                                .filter(function (c) { return c.type === 'text'; })
                                .map(function (c) { return c.text; })
                                .join('\n');
                            return [2 /*return*/, {
                                    response: finalResponse || 'I couldn\'t process your query. Please try again.',
                                    ticker: extractedTicker
                                }];
                        case 7:
                            error_1 = _a.sent();
                            console.error('Query processing error:', error_1);
                            return [2 /*return*/, {
                                    response: 'Sorry, I encountered an error processing your request. Please try again.'
                                }];
                        case 8: return [2 /*return*/];
                    }
                });
            });
        };
        AppService_1.prototype.getStockData = function (ticker) {
            return __awaiter(this, void 0, void 0, function () {
                var url, response, _a, price, size, timestamp, prevCloseUrl, prevResponse, changePercent, changeAmount, prevClose, error_2;
                var _b;
                return __generator(this, function (_c) {
                    switch (_c.label) {
                        case 0:
                            _c.trys.push([0, 5, , 6]);
                            url = "https://api.polygon.io/v2/last/trade/".concat(ticker);
                            return [4 /*yield*/, axios_1.default.get(url, {
                                    params: { apiKey: process.env.POLYGON_API_KEY }
                                })];
                        case 1:
                            response = _c.sent();
                            if (!(response.data.status === 'OK' && response.data.results)) return [3 /*break*/, 3];
                            _a = response.data.results, price = _a.p, size = _a.s, timestamp = _a.t;
                            prevCloseUrl = "https://api.polygon.io/v2/aggs/ticker/".concat(ticker, "/prev");
                            return [4 /*yield*/, axios_1.default.get(prevCloseUrl, {
                                    params: { apiKey: process.env.POLYGON_API_KEY }
                                })];
                        case 2:
                            prevResponse = _c.sent();
                            changePercent = 0;
                            changeAmount = 0;
                            if (prevResponse.data.status === 'OK' && ((_b = prevResponse.data.results) === null || _b === void 0 ? void 0 : _b[0])) {
                                prevClose = prevResponse.data.results[0].c;
                                changeAmount = price - prevClose;
                                changePercent = ((changeAmount / prevClose) * 100).toFixed(2);
                            }
                            return [2 /*return*/, JSON.stringify({
                                    ticker: ticker.toUpperCase(),
                                    price: price,
                                    change: changeAmount.toFixed(2),
                                    changePercent: changePercent,
                                    volume: size,
                                    timestamp: new Date(timestamp).toISOString()
                                })];
                        case 3: return [2 /*return*/, JSON.stringify({
                                error: "No data found for ticker ".concat(ticker)
                            })];
                        case 4: return [3 /*break*/, 6];
                        case 5:
                            error_2 = _c.sent();
                            console.error('Polygon API error:', error_2);
                            return [2 /*return*/, JSON.stringify({
                                    error: "Failed to fetch data for ".concat(ticker, ": ").concat(error_2.message)
                                })];
                        case 6: return [2 /*return*/];
                    }
                });
            });
        };
        return AppService_1;
    }());
    __setFunctionName(_classThis, "AppService");
    (function () {
        var _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
        __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
        AppService = _classThis = _classDescriptor.value;
        if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        __runInitializers(_classThis, _classExtraInitializers);
    })();
    return AppService = _classThis;
}();
exports.AppService = AppService;
