// upsilon.js v1.5.0 (https://github.com/Yaya-Cout/upsilon.js), MIT license.
// Bundled for the browser with esbuild. Exposes the global "Numworks" class.

var Numworks = (() => {
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };

  // node_modules/webdfu/DFU.js
  var require_DFU = __commonJS({
    "node_modules/webdfu/DFU.js"(exports, module) {
      "use strict";
      var DFU = class _DFU {
        static get DETACH() {
          return 0;
        }
        static get DNLOAD() {
          return 1;
        }
        static get UPLOAD() {
          return 2;
        }
        static get GETSTATUS() {
          return 3;
        }
        static get CLRSTATUS() {
          return 4;
        }
        static get GETSTATE() {
          return 5;
        }
        static get ABORT() {
          return 6;
        }
        static get appIDLE() {
          return 0;
        }
        static get appDETACH() {
          return 1;
        }
        static get dfuIDLE() {
          return 2;
        }
        static get dfuDNLOAD_SYNC() {
          return 3;
        }
        static get dfuDNBUSY() {
          return 4;
        }
        static get dfuDNLOAD_IDLE() {
          return 5;
        }
        static get dfuMANIFEST_SYNC() {
          return 6;
        }
        static get dfuMANIFEST() {
          return 7;
        }
        static get dfuMANIFEST_WAIT_RESET() {
          return 8;
        }
        static get dfuUPLOAD_IDLE() {
          return 9;
        }
        static get dfuERROR() {
          return 10;
        }
        static get STATUS_OK() {
          return 0;
        }
        // Device = null;
        static findDeviceDfuInterfaces(device) {
          let interfaces = [];
          for (let conf of device.configurations) {
            for (let intf of conf.interfaces) {
              for (let alt of intf.alternates) {
                if (alt.interfaceClass === 254 && alt.interfaceSubclass === 1 && (alt.interfaceProtocol === 1 || alt.interfaceProtocol === 2)) {
                  let settings = {
                    "configuration": conf,
                    "interface": intf,
                    "alternate": alt,
                    "name": alt.interfaceName
                  };
                  interfaces.push(settings);
                }
              }
            }
          }
          return interfaces;
        }
        static findAllDfuInterfaces() {
          return navigator.usb.getDevices().then(
            (devices) => {
              let matches = [];
              for (let device of devices) {
                let interfaces = _DFU.findDeviceDfuInterfaces(device);
                for (let interface_ of interfaces) {
                  matches.push(new _DFU.Device(device, interface_));
                }
              }
              return matches;
            }
          );
        }
        static parseDeviceDescriptor(data) {
          return {
            bLength: data.getUint8(0),
            bDescriptorType: data.getUint8(1),
            bcdUSB: data.getUint16(2, true),
            bDeviceClass: data.getUint8(4),
            bDeviceSubClass: data.getUint8(5),
            bDeviceProtocol: data.getUint8(6),
            bMaxPacketSize: data.getUint8(7),
            idVendor: data.getUint16(8, true),
            idProduct: data.getUint16(10, true),
            bcdDevice: data.getUint16(12, true),
            iManufacturer: data.getUint8(14),
            iProduct: data.getUint8(15),
            iSerialNumber: data.getUint8(16),
            bNumConfigurations: data.getUint8(17)
          };
        }
        static parseConfigurationDescriptor(data) {
          let descriptorData = new DataView(data.buffer.slice(9));
          let descriptors = _DFU.parseSubDescriptors(descriptorData);
          return {
            bLength: data.getUint8(0),
            bDescriptorType: data.getUint8(1),
            wTotalLength: data.getUint16(2, true),
            bNumInterfaces: data.getUint8(4),
            bConfigurationValue: data.getUint8(5),
            iConfiguration: data.getUint8(6),
            bmAttributes: data.getUint8(7),
            bMaxPower: data.getUint8(8),
            descriptors
          };
        }
        static parseInterfaceDescriptor(data) {
          return {
            bLength: data.getUint8(0),
            bDescriptorType: data.getUint8(1),
            bInterfaceNumber: data.getUint8(2),
            bAlternateSetting: data.getUint8(3),
            bNumEndpoints: data.getUint8(4),
            bInterfaceClass: data.getUint8(5),
            bInterfaceSubClass: data.getUint8(6),
            bInterfaceProtocol: data.getUint8(7),
            iInterface: data.getUint8(8),
            descriptors: []
          };
        }
        static parseFunctionalDescriptor(data) {
          return {
            bLength: data.getUint8(0),
            bDescriptorType: data.getUint8(1),
            bmAttributes: data.getUint8(2),
            wDetachTimeOut: data.getUint16(3, true),
            wTransferSize: data.getUint16(5, true),
            bcdDFUVersion: data.getUint16(7, true)
          };
        }
        static parseSubDescriptors(descriptorData) {
          const DT_INTERFACE = 4;
          const DT_DFU_FUNCTIONAL = 33;
          const USB_CLASS_APP_SPECIFIC = 254;
          const USB_SUBCLASS_DFU = 1;
          let remainingData = descriptorData;
          let descriptors = [];
          let currIntf;
          let inDfuIntf = false;
          while (remainingData.byteLength > 2) {
            let bLength = remainingData.getUint8(0);
            let bDescriptorType = remainingData.getUint8(1);
            let descData = new DataView(remainingData.buffer.slice(0, bLength));
            if (bDescriptorType === DT_INTERFACE) {
              currIntf = _DFU.parseInterfaceDescriptor(descData);
              if (currIntf.bInterfaceClass === USB_CLASS_APP_SPECIFIC && currIntf.bInterfaceSubClass === USB_SUBCLASS_DFU) {
                inDfuIntf = true;
              } else {
                inDfuIntf = false;
              }
              descriptors.push(currIntf);
            } else if (inDfuIntf && bDescriptorType === DT_DFU_FUNCTIONAL) {
              let funcDesc = _DFU.parseFunctionalDescriptor(descData);
              descriptors.push(funcDesc);
              currIntf.descriptors.push(funcDesc);
            } else {
              let desc = {
                bLength,
                bDescriptorType,
                data: descData
              };
              descriptors.push(desc);
              if (currIntf) {
                currIntf.descriptors.push(desc);
              }
            }
            remainingData = new DataView(remainingData.buffer.slice(bLength));
          }
          return descriptors;
        }
      };
      DFU.Device = class {
        constructor(device, settings) {
          this.device_ = device;
          this.settings = settings;
          this.intfNumber = settings["interface"].interfaceNumber;
          this.dnload = this.download;
          this.clrStatus = this.clearStatus;
        }
        logDebug(msg) {
          console.debug(msg);
        }
        logInfo(msg) {
          console.info(msg);
        }
        logWarning(msg) {
          console.warn(msg);
        }
        logError(msg) {
          console.error(msg);
        }
        logProgress(done, total) {
          if (typeof total === "undefined") {
            this.logDebug(done);
          } else {
            this.logDebug(done + "/" + total);
          }
        }
        async open() {
          await this.device_.open();
          const confValue = this.settings.configuration.configurationValue;
          if (this.device_.configuration === null || this.device_.configuration.configurationValue !== confValue) {
            await this.device_.selectConfiguration(confValue);
          }
          const intfNumber = this.settings["interface"].interfaceNumber;
          if (!this.device_.configuration.interfaces[intfNumber].claimed) {
            await this.device_.claimInterface(intfNumber);
          }
          const altSetting = this.settings.alternate.alternateSetting;
          let intf = this.device_.configuration.interfaces[intfNumber];
          if (intf.alternate === null || intf.alternate.alternateSetting !== altSetting) {
            await this.device_.selectAlternateInterface(intfNumber, altSetting);
          }
        }
        async close() {
          try {
            await this.device_.close();
          } catch (error) {
            console.log(error);
          }
        }
        readDeviceDescriptor() {
          const GET_DESCRIPTOR = 6;
          const DT_DEVICE = 1;
          const wValue = DT_DEVICE << 8;
          return this.device_.controlTransferIn({
            "requestType": "standard",
            "recipient": "device",
            "request": GET_DESCRIPTOR,
            "value": wValue,
            "index": 0
          }, 18).then(
            (result) => {
              if (result.status === "ok") {
                return Promise.resolve(result.data);
              } else {
                return Promise.reject(result.status);
              }
            }
          );
        }
        async readStringDescriptor(index, langID) {
          if (typeof langID === "undefined") {
            langID = 0;
          }
          const GET_DESCRIPTOR = 6;
          const DT_STRING = 3;
          const wValue = DT_STRING << 8 | index;
          const request_setup = {
            "requestType": "standard",
            "recipient": "device",
            "request": GET_DESCRIPTOR,
            "value": wValue,
            "index": langID
          };
          var result = await this.device_.controlTransferIn(request_setup, 1);
          if (result.status === "ok") {
            const bLength = result.data.getUint8(0);
            result = await this.device_.controlTransferIn(request_setup, bLength);
            if (result.status === "ok") {
              const len = (bLength - 2) / 2;
              let u16_words = [];
              for (let i = 0; i < len; i++) {
                u16_words.push(result.data.getUint16(2 + i * 2, true));
              }
              if (langID === 0) {
                return u16_words;
              } else {
                return String.fromCharCode.apply(String, u16_words);
              }
            }
          }
          throw new Error(`Failed to read string descriptor ${index}: ${result.status}`);
        }
        async readInterfaceNames() {
          const DT_INTERFACE = 4;
          let configs = {};
          let allStringIndices = /* @__PURE__ */ new Set();
          for (let configIndex = 0; configIndex < this.device_.configurations.length; configIndex++) {
            const rawConfig = await this.readConfigurationDescriptor(configIndex);
            let configDesc = DFU.parseConfigurationDescriptor(rawConfig);
            let configValue = configDesc.bConfigurationValue;
            configs[configValue] = {};
            for (let desc of configDesc.descriptors) {
              if (desc.bDescriptorType === DT_INTERFACE) {
                if (!(desc.bInterfaceNumber in configs[configValue])) {
                  configs[configValue][desc.bInterfaceNumber] = {};
                }
                configs[configValue][desc.bInterfaceNumber][desc.bAlternateSetting] = desc.iInterface;
                if (desc.iInterface > 0) {
                  allStringIndices.add(desc.iInterface);
                }
              }
            }
          }
          let strings = {};
          for (let index of allStringIndices) {
            try {
              strings[index] = await this.readStringDescriptor(index, 1033);
            } catch (error) {
              console.log(error);
              strings[index] = null;
            }
          }
          for (let configValue in configs) {
            for (let intfNumber in configs[configValue]) {
              for (let alt in configs[configValue][intfNumber]) {
                const iIndex = configs[configValue][intfNumber][alt];
                configs[configValue][intfNumber][alt] = strings[iIndex];
              }
            }
          }
          return configs;
        }
        readConfigurationDescriptor(index) {
          const GET_DESCRIPTOR = 6;
          const DT_CONFIGURATION = 2;
          const wValue = DT_CONFIGURATION << 8 | index;
          return this.device_.controlTransferIn({
            "requestType": "standard",
            "recipient": "device",
            "request": GET_DESCRIPTOR,
            "value": wValue,
            "index": 0
          }, 4).then(
            (result) => {
              if (result.status === "ok") {
                let wLength = result.data.getUint16(2, true);
                return this.device_.controlTransferIn({
                  "requestType": "standard",
                  "recipient": "device",
                  "request": GET_DESCRIPTOR,
                  "value": wValue,
                  "index": 0
                }, wLength);
              } else {
                return Promise.reject(result.status);
              }
            }
          ).then(
            (result) => {
              if (result.status === "ok") {
                return Promise.resolve(result.data);
              } else {
                return Promise.reject(result.status);
              }
            }
          );
        }
        requestOut(bRequest, data, wValue = 0) {
          return this.device_.controlTransferOut({
            "requestType": "class",
            "recipient": "interface",
            "request": bRequest,
            "value": wValue,
            "index": this.intfNumber
          }, data).then(
            (result) => {
              if (result.status === "ok") {
                return Promise.resolve(result.bytesWritten);
              } else {
                return Promise.reject(result.status);
              }
            },
            (error) => {
              return Promise.reject("ControlTransferOut failed: " + error);
            }
          );
        }
        requestIn(bRequest, wLength, wValue = 0) {
          return this.device_.controlTransferIn({
            "requestType": "class",
            "recipient": "interface",
            "request": bRequest,
            "value": wValue,
            "index": this.intfNumber
          }, wLength).then(
            (result) => {
              if (result.status === "ok") {
                return Promise.resolve(result.data);
              } else {
                return Promise.reject(result.status);
              }
            },
            (error) => {
              console.error(error);
              return Promise.reject("ControlTransferIn failed: " + error);
            }
          );
        }
        detach() {
          return this.requestOut(DFU.DETACH, void 0, 1e3);
        }
        async waitDisconnected(timeout) {
          let device = this;
          let usbDevice = this.device_;
          return new Promise(function(resolve, reject) {
            let timeoutID;
            if (timeout > 0) {
              timeoutID = setTimeout(reject, timeout);
            }
            function onDisconnect(event) {
              if (event.device === usbDevice) {
                if (timeout > 0) {
                  clearTimeout(timeoutID);
                }
                device.disconnected = true;
                navigator.usb.removeEventListener("disconnect", onDisconnect);
                event.stopPropagation();
                resolve(device);
              }
            }
            navigator.usb.addEventListener("disconnect", onDisconnect);
          });
        }
        download(data, blockNum) {
          return this.requestOut(DFU.DNLOAD, data, blockNum);
        }
        upload(length, blockNum) {
          return this.requestIn(DFU.UPLOAD, length, blockNum);
        }
        clearStatus() {
          return this.requestOut(DFU.CLRSTATUS);
        }
        getStatus() {
          return this.requestIn(DFU.GETSTATUS, 6).then(
            (data) => Promise.resolve({
              "status": data.getUint8(0),
              "pollTimeout": data.getUint32(1, true) & 16777215,
              "state": data.getUint8(4)
            }),
            (error) => Promise.reject("DFU GETSTATUS failed: " + error)
          );
        }
        getState() {
          return this.requestIn(DFU.GETSTATE, 1).then(
            (data) => Promise.resolve(data.getUint8(0)),
            (error) => Promise.reject("DFU GETSTATE failed: " + error)
          );
        }
        abort() {
          return this.requestOut(DFU.ABORT);
        }
        async abortToIdle() {
          await this.abort();
          let state = await this.getState();
          if (state === DFU.dfuERROR) {
            await this.clearStatus();
            state = await this.getState();
          }
          if (state !== DFU.dfuIDLE) {
            throw new Error("Failed to return to idle state after abort: state " + state.state);
          }
        }
        async do_upload(xfer_size, max_size = Infinity, first_block = 0) {
          let transaction = first_block;
          let blocks = [];
          let bytes_read = 0;
          this.logInfo("Copying data from DFU device to browser");
          this.logProgress(0);
          let result;
          let bytes_to_read;
          do {
            bytes_to_read = Math.min(xfer_size, max_size - bytes_read);
            result = await this.upload(bytes_to_read, transaction++);
            this.logDebug("Read " + result.byteLength + " bytes");
            if (result.byteLength > 0) {
              blocks.push(result);
              bytes_read += result.byteLength;
            }
            if (Number.isFinite(max_size)) {
              this.logProgress(bytes_read, max_size);
            } else {
              this.logProgress(bytes_read);
            }
          } while (bytes_read < max_size && result.byteLength === bytes_to_read);
          if (bytes_read === max_size) {
            await this.abortToIdle();
          }
          this.logInfo(`Read ${bytes_read} bytes`);
          return new Blob(blocks, { type: "application/octet-stream" });
        }
        async poll_until(state_predicate) {
          let dfu_status = await this.getStatus();
          let device = this;
          function async_sleep(duration_ms) {
            return new Promise(function(resolve, reject) {
              device.logDebug("Sleeping for " + duration_ms + "ms");
              setTimeout(resolve, duration_ms);
            });
          }
          while (!state_predicate(dfu_status.state) && dfu_status.state !== DFU.dfuERROR) {
            await async_sleep(dfu_status.pollTimeout);
            dfu_status = await this.getStatus();
          }
          return dfu_status;
        }
        poll_until_idle(idle_state) {
          return this.poll_until((state) => state === idle_state);
        }
        async do_download(xfer_size, data, manifestationTolerant) {
          let bytes_sent = 0;
          let expected_size = data.byteLength;
          let transaction = 0;
          this.logInfo("Copying data from browser to DFU device");
          this.logProgress(bytes_sent, expected_size);
          while (bytes_sent < expected_size) {
            const bytes_left = expected_size - bytes_sent;
            const chunk_size = Math.min(bytes_left, xfer_size);
            let bytes_written = 0;
            let dfu_status;
            try {
              bytes_written = await this.download(data.slice(bytes_sent, bytes_sent + chunk_size), transaction++);
              this.logDebug("Sent " + bytes_written + " bytes");
              dfu_status = await this.poll_until_idle(DFU.dfuDNLOAD_IDLE);
            } catch (error) {
              throw new Error("Error during DFU download: " + error);
            }
            if (dfu_status.status !== DFU.STATUS_OK) {
              throw new Error(`DFU DOWNLOAD failed state=${dfu_status.state}, status=${dfu_status.status}`);
            }
            this.logDebug("Wrote " + bytes_written + " bytes");
            bytes_sent += bytes_written;
            this.logProgress(bytes_sent, expected_size);
          }
          this.logDebug("Sending empty block");
          try {
            await this.download(new ArrayBuffer([]), transaction++);
          } catch (error) {
            throw new Error("Error during final DFU download: " + error);
          }
          this.logInfo("Wrote " + bytes_sent + " bytes");
          this.logInfo("Manifesting new firmware");
          if (manifestationTolerant) {
            let dfu_status;
            try {
              dfu_status = await this.poll_until((state) => state === DFU.dfuIDLE || state === DFU.dfuMANIFEST_WAIT_RESET);
              if (dfu_status.state === DFU.dfuMANIFEST_WAIT_RESET) {
                this.logDebug("Device transitioned to MANIFEST_WAIT_RESET even though it is manifestation tolerant");
              }
              if (dfu_status.status !== DFU.STATUS_OK) {
                throw new Error(`DFU MANIFEST failed state=${dfu_status.state}, status=${dfu_status.status}`);
              }
            } catch (error) {
              if (error.endsWith("ControlTransferIn failed: NotFoundError: Device unavailable.") || error.endsWith("ControlTransferIn failed: NotFoundError: The device was disconnected.")) {
                this.logWarning("Unable to poll final manifestation status");
              } else {
                throw new Error("Error during DFU manifest: " + error);
              }
            }
          } else {
            try {
              let final_status = await this.getStatus();
              this.logDebug(`Final DFU status: state=${final_status.state}, status=${final_status.status}`);
            } catch (error) {
              this.logDebug("Manifest GET_STATUS poll error: " + error);
            }
          }
          try {
            await this.device_.reset();
          } catch (error) {
            if (error === "NetworkError: Unable to reset the device." || error === "NotFoundError: Device unavailable." || error === "NotFoundError: The device was disconnected.") {
              this.logDebug("Ignored reset error");
            } else {
              throw new Error("Error during reset for manifestation: " + error);
            }
          }
          return;
        }
      };
      module.exports = DFU;
    }
  });

  // node_modules/webdfu/DFUse.js
  var require_DFUse = __commonJS({
    "node_modules/webdfu/DFUse.js"(exports, module) {
      "use strict";
      var DFU = require_DFU();
      var DFUse = class extends DFU {
        static get GET_COMMANDS() {
          return 0;
        }
        static get SET_ADDRESS() {
          return 33;
        }
        static get ERASE_SECTOR() {
          return 65;
        }
        static parseMemoryDescriptor(desc) {
          const nameEndIndex = desc.indexOf("/");
          if (!desc.startsWith("@") || nameEndIndex === -1) {
            throw new Error(`Not a DfuSe memory descriptor: "${desc}"`);
          }
          const name = desc.substring(1, nameEndIndex).trim();
          const segmentString = desc.substring(nameEndIndex);
          let segments = [];
          const sectorMultipliers = {
            " ": 1,
            "B": 1,
            "K": 1024,
            "M": 1048576
          };
          let contiguousSegmentRegex = /\/\s*(0x[0-9a-fA-F]{1,8})\s*\/(\s*[0-9]+\s*\*\s*[0-9]+\s?[ BKM]\s*[abcdefg]\s*,?\s*)+/g;
          let contiguousSegmentMatch;
          while (contiguousSegmentMatch = contiguousSegmentRegex.exec(segmentString)) {
            let segmentRegex = /([0-9]+)\s*\*\s*([0-9]+)\s?([ BKM])\s*([abcdefg])\s*,?\s*/g;
            let startAddress = parseInt(contiguousSegmentMatch[1], 16);
            let segmentMatch;
            while (segmentMatch = segmentRegex.exec(contiguousSegmentMatch[0])) {
              let segment = {};
              let sectorCount = parseInt(segmentMatch[1], 10);
              let sectorSize = parseInt(segmentMatch[2]) * sectorMultipliers[segmentMatch[3]];
              let properties = segmentMatch[4].charCodeAt(0) - "a".charCodeAt(0) + 1;
              segment.start = startAddress;
              segment.sectorSize = sectorSize;
              segment.end = startAddress + sectorSize * sectorCount;
              segment.readable = (properties & 1) !== 0;
              segment.erasable = (properties & 2) !== 0;
              segment.writable = (properties & 4) !== 0;
              segments.push(segment);
              startAddress += sectorSize * sectorCount;
            }
          }
          return { "name": name, "segments": segments };
        }
      };
      DFUse.Device = class extends DFU.Device {
        constructor(device, settings) {
          super(device, settings);
          this.memoryInfo = null;
          this.startAddress = NaN;
          if (settings.name) {
            this.memoryInfo = DFUse.parseMemoryDescriptor(settings.name);
          }
        }
        async dfuseCommand(command, param, len) {
          if (typeof param === "undefined" && typeof len === "undefined") {
            param = 0;
            len = 1;
          }
          const commandNames = {
            0: "GET_COMMANDS",
            33: "SET_ADDRESS",
            65: "ERASE_SECTOR"
          };
          let payload = new ArrayBuffer(len + 1);
          let view = new DataView(payload);
          view.setUint8(0, command);
          if (len === 1) {
            view.setUint8(1, param);
          } else if (len === 4) {
            view.setUint32(1, param, true);
          } else {
            throw new Error("Don't know how to handle data of len " + len);
          }
          try {
            await this.download(payload, 0);
          } catch (error) {
            throw new Error("Error during special DfuSe command " + commandNames[command] + ":" + error);
          }
          let status = await this.poll_until((state) => state !== DFU.dfuDNBUSY);
          if (status.status !== DFU.STATUS_OK) {
            throw new Error("Special DfuSe command " + commandNames[command] + " failed");
          }
        }
        getSegment(addr) {
          if (!this.memoryInfo || !this.memoryInfo.segments) {
            throw new Error("No memory map information available");
          }
          for (let segment of this.memoryInfo.segments) {
            if (segment.start <= addr && addr < segment.end) {
              return segment;
            }
          }
          return null;
        }
        getSectorStart(addr, segment) {
          if (typeof segment === "undefined") {
            segment = this.getSegment(addr);
          }
          if (!segment) {
            throw new Error(`Address ${addr.toString(16)} outside of memory map`);
          }
          const sectorIndex = Math.floor((addr - segment.start) / segment.sectorSize);
          return segment.start + sectorIndex * segment.sectorSize;
        }
        getSectorEnd(addr, segment) {
          if (typeof segment === "undefined") {
            segment = this.getSegment(addr);
          }
          if (!segment) {
            throw new Error(`Address ${addr.toString(16)} outside of memory map`);
          }
          const sectorIndex = Math.floor((addr - segment.start) / segment.sectorSize);
          return segment.start + (sectorIndex + 1) * segment.sectorSize;
        }
        getFirstWritableSegment() {
          if (!this.memoryInfo || !this.memoryInfo.segments) {
            throw new Error("No memory map information available");
          }
          for (let segment of this.memoryInfo.segments) {
            if (segment.writable) {
              return segment;
            }
          }
          return null;
        }
        getMaxReadSize(startAddr) {
          if (!this.memoryInfo || !this.memoryInfo.segments) {
            throw new Error("No memory map information available");
          }
          let numBytes = 0;
          for (let segment of this.memoryInfo.segments) {
            if (segment.start <= startAddr && startAddr < segment.end) {
              if (segment.readable) {
                numBytes += segment.end - startAddr;
              } else {
                return 0;
              }
            } else if (segment.start === startAddr + numBytes) {
              if (segment.readable) {
                numBytes += segment.end - segment.start;
              } else {
                break;
              }
            }
          }
          return numBytes;
        }
        async erase(startAddr, length) {
          let segment = this.getSegment(startAddr);
          let addr = this.getSectorStart(startAddr, segment);
          const endAddr = this.getSectorEnd(startAddr + length - 1);
          let bytesErased = 0;
          const bytesToErase = endAddr - addr;
          if (bytesToErase > 0) {
            this.logProgress(bytesErased, bytesToErase);
          }
          while (addr < endAddr) {
            if (segment.end <= addr) {
              segment = this.getSegment(addr);
            }
            if (!segment.erasable) {
              bytesErased = Math.min(bytesErased + segment.end - addr, bytesToErase);
              addr = segment.end;
              this.logProgress(bytesErased, bytesToErase);
              continue;
            }
            const sectorIndex = Math.floor((addr - segment.start) / segment.sectorSize);
            const sectorAddr = segment.start + sectorIndex * segment.sectorSize;
            this.logDebug(`Erasing ${segment.sectorSize}B at 0x${sectorAddr.toString(16)}`);
            await this.dfuseCommand(DFUse.ERASE_SECTOR, sectorAddr, 4);
            addr = sectorAddr + segment.sectorSize;
            bytesErased += segment.sectorSize;
            this.logProgress(bytesErased, bytesToErase);
          }
        }
        async do_download(xfer_size, data, manifestationTolerant) {
          if (!this.memoryInfo || !this.memoryInfo.segments) {
            throw new Error("No memory map available");
          }
          this.logInfo("Erasing DFU device memory");
          let bytes_sent = 0;
          let expected_size = data.byteLength;
          let startAddress = this.startAddress;
          if (isNaN(startAddress)) {
            startAddress = this.memoryInfo.segments[0].start;
            this.logWarning("Using inferred start address 0x" + startAddress.toString(16));
          } else if (this.getSegment(startAddress) === null) {
            this.logError(`Start address 0x${startAddress.toString(16)} outside of memory map bounds`);
          }
          await this.erase(startAddress, expected_size);
          this.logInfo("Copying data from browser to DFU device");
          let address = startAddress;
          while (bytes_sent < expected_size) {
            const bytes_left = expected_size - bytes_sent;
            const chunk_size = Math.min(bytes_left, xfer_size);
            let bytes_written = 0;
            let dfu_status;
            try {
              await this.dfuseCommand(DFUse.SET_ADDRESS, address, 4);
              this.logDebug(`Set address to 0x${address.toString(16)}`);
              bytes_written = await this.download(data.slice(bytes_sent, bytes_sent + chunk_size), 2);
              this.logDebug("Sent " + bytes_written + " bytes");
              dfu_status = await this.poll_until_idle(DFU.dfuDNLOAD_IDLE);
              address += chunk_size;
            } catch (error) {
              throw new Error("Error during DfuSe download: " + error);
            }
            if (dfu_status.status !== DFU.STATUS_OK) {
              throw new Error(`DFU DOWNLOAD failed state=${dfu_status.state}, status=${dfu_status.status}`);
            }
            this.logDebug("Wrote " + bytes_written + " bytes");
            bytes_sent += bytes_written;
            this.logProgress(bytes_sent, expected_size);
          }
          this.logInfo(`Wrote ${bytes_sent} bytes`);
          if (manifestationTolerant) {
            this.logInfo("Manifesting new firmware");
            try {
              await this.dfuseCommand(DFUse.SET_ADDRESS, startAddress, 4);
              await this.download(new ArrayBuffer(), 2);
            } catch (error) {
              throw new Error("Error during DfuSe manifestation: " + error);
            }
            try {
              await this.poll_until((state) => state === DFU.dfuMANIFEST);
            } catch (error) {
              this.logError(error);
            }
          }
        }
        async do_upload(xfer_size, max_size) {
          let startAddress = this.startAddress;
          if (isNaN(startAddress)) {
            startAddress = this.memoryInfo.segments[0].start;
            this.logWarning("Using inferred start address 0x" + startAddress.toString(16));
          } else if (this.getSegment(startAddress) === null) {
            this.logWarning(`Start address 0x${startAddress.toString(16)} outside of memory map bounds`);
          }
          this.logInfo(`Reading up to 0x${max_size.toString(16)} bytes starting at 0x${startAddress.toString(16)}`);
          let state = await this.getState();
          if (state !== DFU.dfuIDLE) {
            await this.abortToIdle();
          }
          await this.dfuseCommand(DFUse.SET_ADDRESS, startAddress, 4);
          await this.abortToIdle();
          return await super.do_upload(xfer_size, max_size, 2);
        }
      };
      module.exports = DFUse;
    }
  });

  // node_modules/webdfu/index.js
  var require_webdfu = __commonJS({
    "node_modules/webdfu/index.js"(exports, module) {
      var DFU = require_DFU();
      var DFUse = require_DFUse();
      module.exports = {
        DFU,
        DFUse
      };
    }
  });

  // Storage.js
  var require_Storage = __commonJS({
    "Storage.js"(exports, module) {
      var Storage = class {
        constructor() {
          this.magik = null;
          this.records = null;
        }
        async __encodePyRecord(record) {
          var content = new TextEncoder("utf-8").encode(record.code.normalize("NFKD"));
          record.data = new Blob([
            concatTypedArrays(
              new Uint8Array([record.autoImport ? 1 : 0]),
              concatTypedArrays(
                content,
                new Uint8Array([0])
              )
            )
          ]);
          delete record.autoImport;
          delete record.code;
          return record;
        }
        __getRecordEncoders() {
          return {
            py: this.__encodePyRecord.bind(this)
          };
        }
        async __assembleStorage(records, maxSize) {
          const encoder = new TextEncoder();
          var data = new Uint8Array([186, 221, 11, 238]);
          for (var i in records) {
            var record = records[i];
            var name = record.name + "." + record.type;
            var encoded_name = concatTypedArrays(
              // We remove non-ASCII characters as they often cause calculator crashs
              // Upsilon.js don't support reading non-ASCII filenames
              encoder.encode(name.replace(/[^\x00-\x7F]/g, "")),
              new Uint8Array([0])
            );
            var encoded_content = concatTypedArrays(
              encoded_name,
              new Uint8Array(await record.data.arrayBuffer())
            );
            var length_buffer = new Uint8Array([255, 255]);
            encoded_content = concatTypedArrays(length_buffer, encoded_content);
            var dv = new DataView(encoded_content.buffer);
            dv.setUint16(0, encoded_content.length, true);
            if (data.length + encoded_content.length + 2 > maxSize) {
              console.error("Too much data!");
              throw new Error("Too much data!");
            }
            data = concatTypedArrays(data, encoded_content);
          }
          data = concatTypedArrays(data, new Uint8Array([0, 0]));
          return new Blob([data]);
        }
        async __encodeRecord(record) {
          var encoders = this.__getRecordEncoders();
          if (record.type in encoders) {
            record = encoders[record.type](record);
          }
          return record;
        }
        /**
         * Encode the storage from data stored in this class.
         * The second 0xBAD00BEE isn't included.
         *
         * @param   size        max size the storage can take
         *
         * @return  a blob, representing the encoded storage.
         *
         * @throw   Errors      when too much data is passed.
         */
        async encodeStorage(size) {
          var records = Object.assign({}, this.records);
          for (var i in this.records) {
            records[i] = await this.__encodeRecord(records[i]);
          }
          return await this.__assembleStorage(records, size);
        }
        async __sliceStorage(blob) {
          var dv = new DataView(await blob.arrayBuffer());
          if (dv.getUint32(0, false) === 3135048686) {
            var offset = 4;
            var records = [];
            do {
              var size = dv.getUint16(offset, true);
              if (size === 0) break;
              var name = this.__readString(dv, offset + 2, size - 2);
              var data = blob.slice(offset + 2 + name.size, offset + size);
              var record = {
                name: name.content.split(/\.(?=[^\.]+$)/)[0],
                // eslint-disable-line no-useless-escape
                type: name.content.split(/\.(?=[^\.]+$)/)[1],
                // eslint-disable-line no-useless-escape
                data
              };
              records.push(record);
              offset += size;
            } while (size !== 0 && offset < blob.size);
            return records;
          } else {
            return {};
          }
        }
        __readString(dv, index, maxLen) {
          var out = "";
          var i = 0;
          for (i = 0; i < maxLen || maxLen === 0; i++) {
            var chr = dv.getUint8(index + i);
            if (chr === 0) {
              break;
            }
            out += String.fromCharCode(chr);
          }
          return {
            size: i + 1,
            content: out
          };
        }
        async __parsePyRecord(record) {
          var dv = new DataView(await record.data.arrayBuffer());
          record.autoImport = dv.getUint8(0) !== 0;
          var codeDataview = new DataView(await record.data.slice(1, record.data.size - 1).arrayBuffer());
          record.code = new TextDecoder("utf-8").decode(codeDataview);
          delete record.data;
          return record;
        }
        __getRecordParsers() {
          return {
            py: this.__parsePyRecord.bind(this)
          };
        }
        async __parseRecord(record) {
          var parsers = this.__getRecordParsers();
          if (record.type in parsers) {
            record = parsers[record.type](record);
          }
          return record;
        }
        /**
         * Decode the storage.
         *
         * @param   blob        the encoded storage.
         */
        async parseStorage(blob) {
          var dv = new DataView(await blob.arrayBuffer());
          this.magik = dv.getUint32(0, false) === 3135048686;
          this.records = {};
          if (this.magik) {
            this.records = await this.__sliceStorage(blob);
            for (var i in this.records) {
              this.records[i] = await this.__parseRecord(this.records[i]);
            }
          }
        }
      };
      function concatTypedArrays(a, b) {
        if (!a && !b) throw new Error("Please specify valid arguments for parameters a and b.");
        if (!b || b.length === 0) return a;
        if (!a || a.length === 0) return b;
        if (Object.prototype.toString.call(a) !== Object.prototype.toString.call(b))
          throw new Error("The types of the two arguments passed for parameters a and b do not match.");
        var c = new a.constructor(a.length + b.length);
        c.set(a);
        c.set(b, a.length);
        return c;
      }
      module.exports = Storage;
    }
  });

  // Recovery.js
  var require_Recovery = __commonJS({
    "Recovery.js"(exports, module) {
      var WebDFU = require_webdfu();
      var DFU = WebDFU.DFU;
      var DFUse = WebDFU.DFUse;
      var Storage = require_Storage();
      var AUTOCONNECT_DELAY = 1e3;
      var Recovery = class {
        constructor() {
          this.device = null;
          this.transferSize = 2048;
          this.manifestationTolerant = false;
          this.autoconnectId = null;
        }
        /**
             * Get approximated the model of the calculator.
        
             * This just checks the size of the internal size, because that's everything the STM32 bootloader
             * exposes.
             *
             * @note    The check for the N0110 **WILL** break if a new model happens to actually have 512K internal.
             *          We have to ckeck for 512K because every STM32F73x bootloaders advertize 512K regardless of
             *          the actual capacity of the internal flah.
             *          TODO: Find a better way to detect the model (Numworks' private API ?)
             *
             * @return  "0110" for an unmodified n0110 (512K advertized internal).
             *          "0100" for unmodified n0100 (1M internal).
             *          "????" for something unknown (Other internal sizes).
             */
        getModel(exclude_modded = true) {
          var internal_size = 0;
          for (let i = 0; i < this.device.memoryInfo.segments.length; i++) {
            if (this.device.memoryInfo.segments[i].start >= 134217728 && this.device.memoryInfo.segments[i].start <= 135266303) {
              internal_size += this.device.memoryInfo.segments[i].end - this.device.memoryInfo.segments[i].start;
            }
          }
          if (internal_size === 524288) {
            return "0110";
          } else if (internal_size === 1048576) {
            return "0100";
          } else {
            return "????";
          }
        }
        /**
         * Flash buffer to recovery location, in RAM.
         *
         * @param   buffer      ArrayBuffer to flash.
         */
        async flashRecovery(buffer) {
          this.device.startAddress = 537067520;
          await this.device.clearStatus();
          await this.device.do_download(this.transferSize, buffer, true);
        }
        async __getDFUDescriptorProperties(device) {
          return device.readConfigurationDescriptor(0).then(
            (data) => {
              let configDesc = DFU.parseConfigurationDescriptor(data);
              let funcDesc = null;
              let configValue = device.settings.configuration.configurationValue;
              if (configDesc.bConfigurationValue === configValue) {
                for (let desc of configDesc.descriptors) {
                  if (desc.bDescriptorType === 33 && desc.hasOwnProperty("bcdDFUVersion")) {
                    funcDesc = desc;
                    break;
                  }
                }
              }
              if (funcDesc) {
                return {
                  WillDetach: (funcDesc.bmAttributes & 8) !== 0,
                  ManifestationTolerant: (funcDesc.bmAttributes & 4) !== 0,
                  CanUpload: (funcDesc.bmAttributes & 2) !== 0,
                  CanDnload: (funcDesc.bmAttributes & 1) !== 0,
                  TransferSize: funcDesc.wTransferSize,
                  DetachTimeOut: funcDesc.wDetachTimeOut,
                  DFUVersion: funcDesc.bcdDFUVersion
                };
              } else {
                return {};
              }
            },
            (error) => {
            }
          );
        }
        /**
         * Detect a numworks calculator.
         *
         * @param   successCallback     Callback in case of success.
         * @param   errorCallback       Callback in case of error.
         */
        async detect(successCallback, errorCallback) {
          var _this = this;
          navigator.usb.requestDevice({ "filters": [{ "vendorId": 1155, "productId": 57105 }] }).then(
            async (selectedDevice) => {
              let interfaces = DFU.findDeviceDfuInterfaces(selectedDevice);
              await _this.__fixInterfaceNames(selectedDevice, interfaces);
              _this.device = await _this.__connect(new DFU.Device(selectedDevice, interfaces[0]));
              successCallback();
            }
          ).catch((error) => {
            errorCallback(error);
          });
        }
        /**
         * Connect to a WebDFU device.
         *
         * @param   device      The WebUSB device to connect to.
         */
        async __connect(device) {
          try {
            await device.open();
          } catch (error) {
            throw error;
          }
          let desc = {};
          try {
            desc = await this.__getDFUDescriptorProperties(device);
          } catch (error) {
            throw error;
          }
          if (desc && Object.keys(desc).length > 0) {
            device.properties = desc;
            this.transferSize = desc.TransferSize;
            if (desc.CanDnload) {
              this.manifestationTolerant = desc.ManifestationTolerant;
            }
            if ((desc.DFUVersion === 256 || desc.DFUVersion === 282) && device.settings.alternate.interfaceProtocol === 2) {
              device = new DFUse.Device(device.device_, device.settings);
              if (device.memoryInfo) {
                device.memoryInfo.segments.unshift({
                  start: 536870912,
                  sectorSize: 1024,
                  end: 537133056,
                  readable: true,
                  erasable: false,
                  writable: true
                });
              }
            }
          }
          device.logDebug = console.log;
          device.logInfo = console.info;
          device.logWarning = console.warn;
          device.logError = console.error;
          device.logProgress = console.log;
          return device;
        }
        async __autoConnectDevice(device) {
          let interfaces = DFU.findDeviceDfuInterfaces(device.device_);
          await this.__fixInterfaceNames(device.device_, interfaces);
          device = await this.__connect(new DFU.Device(device.device_, interfaces[0]));
          return device;
        }
        /**
         * Autoconnect a numworks calculator
         *
         * @param   serial      Serial number. If ommited, any will work.
         */
        autoConnect(callback, serial) {
          var _this = this;
          var vid = 1155, pid = 57105;
          DFU.findAllDfuInterfaces().then(async (dfu_devices) => {
            let matching_devices = _this.__findMatchingDevices(vid, pid, serial, dfu_devices);
            if (matching_devices.length !== 0) {
              this.stopAutoConnect();
              this.device = await this.__autoConnectDevice(matching_devices[0]);
              await callback();
            }
          });
          this.autoconnectId = setTimeout(this.autoConnect.bind(this, callback, serial), AUTOCONNECT_DELAY);
        }
        /**
         * Stop autoconnection.
         */
        stopAutoConnect() {
          if (this.autoconnectId === null) return;
          clearTimeout(this.autoconnectId);
          this.autoconnectId = null;
        }
        async __fixInterfaceNames(device_, interfaces) {
          if (interfaces.some((intf) => intf.name === null)) {
            let tempDevice = new DFU.Device(device_, interfaces[0]);
            await tempDevice.device_.open();
            let mapping = await tempDevice.readInterfaceNames();
            await tempDevice.close();
            for (let intf of interfaces) {
              if (intf.name === null) {
                let configIndex = intf.configuration.configurationValue;
                let intfNumber = intf["interface"].interfaceNumber;
                let alt = intf.alternate.alternateSetting;
                intf.name = mapping[configIndex][intfNumber][alt];
              }
            }
          }
        }
        __findMatchingDevices(vid, pid, serial, dfu_devices) {
          let matching_devices = [];
          for (let dfu_device of dfu_devices) {
            if (serial) {
              if (dfu_device.device_.serialNumber === serial) {
                matching_devices.push(dfu_device);
              }
            } else {
              if (!pid && vid > 0 && dfu_device.device_.vendorId === vid || !vid && pid > 0 && dfu_device.device_.productId === pid || vid > 0 && pid > 0 && dfu_device.device_.vendorId === vid && dfu_device.device_.productId === pid) {
                matching_devices.push(dfu_device);
              }
            }
          }
          return matching_devices;
        }
        /**
         * Get storage from the calculator.
         *
         * @param   address     Storage address
         * @param   size        Storage size.
         *
         * @return  The sotrage, as a Blob.
         */
        async __retreiveStorage(address, size) {
          this.device.startAddress = address;
          return await this.device.do_upload(this.transferSize, size + 8);
        }
        /**
         * Flash storage to the calculator.
         *
         * @param   address     Storage address
         * @param   data        Storage data.
         */
        async __flashStorage(address, data) {
          this.device.startAddress = address;
          await this.device.do_download(this.transferSize, data, false);
        }
        onUnexpectedDisconnect(event, callback) {
          if (this.device !== null && this.device.device_ !== null) {
            if (this.device.device_ === event.device) {
              this.device.disconnected = true;
              callback(event);
              this.device = null;
            }
          }
        }
      };
      module.exports = Recovery;
    }
  });

  // Numworks.js
  var require_Numworks = __commonJS({
    "Numworks.js"(exports, module) {
      var WebDFU = require_webdfu();
      var DFU = WebDFU.DFU;
      var DFUse = WebDFU.DFUse;
      var Storage = require_Storage();
      var Recovery = require_Recovery();
      var AUTOCONNECT_DELAY = 1e3;
      var Numworks = class _Numworks {
        constructor() {
          this.device = null;
          this.transferSize = 2048;
          this.manifestationTolerant = false;
          this.autoconnectId = null;
        }
        /**
         * Get the model of the calculator.
         *
         * @param   exclude_modded  Only include calculator which can be officially purchased from Numworks.
         *                          This includes "0100" and "0110". If a modded Numworks is found, it'll show
         *                          the unmoded version (eg. "0100-8M" becomes "0100").
         *
         * @return  "0110" for an unmodified n0110 (64K internal 8M external).                      "0110" is returned with {exclude_modded}.
         *          "0110-0M" for a modified n0110 (64K internal, no external).                     "????" is returned with {exclude_modded}.
         *          "0110-16M" for a modified n0110 (64K internal, 16M external).                   "0110" is returned with {exclude_modded}.
         *          "0100" for unmodified n0100 (1M internal, no external).                         "0100" is returned with {exclude_modded}.
         *          "0100-8M"  for a "Numworks++" with 8M external (1M internal, 8M external).      "0100" is returned with {exclude_modded}.
         *          "0100-16M" for a "Numworks++" with 16M external (1M internal, 16M external).    "0100" is returned with {exclude_modded}.
         *
         *          Other flash sizes don't exist for the packaging the Numworks (SOIC-8) uses, so it's safe to assume
         *          we'll only encounter 0M, 8M and 16M versions.
         *
         *          "????" if can't be determined (maybe the user plugged a DFU capable device which isn't a Numworks).
         */
        getModel(exclude_modded = true) {
          var internal_size = 0;
          var external_size = 0;
          for (let i = 0; i < this.device.memoryInfo.segments.length; i++) {
            if (this.device.memoryInfo.segments[i].start >= 134217728 && this.device.memoryInfo.segments[i].start <= 135266303) {
              internal_size += this.device.memoryInfo.segments[i].end - this.device.memoryInfo.segments[i].start;
            }
            if (this.device.memoryInfo.segments[i].start >= 2415919104 && this.device.memoryInfo.segments[i].start <= 2684354559) {
              external_size += this.device.memoryInfo.segments[i].end - this.device.memoryInfo.segments[i].start;
            }
          }
          if (this.device.device_.productName == "Upsilon Bootloader") {
            return "0110";
          }
          if (this.device.device_.productName == "Upsilon Calculator") {
            return external_size ? "0110" : "0100";
          }
          let usbDeviceVersion = "" + this.device.device_.deviceVersionMajor + this.device.device_.deviceVersionMinor + this.device.device_.deviceVersionSubminor;
          switch (usbDeviceVersion) {
            case "120":
              return "0120";
            case "115":
              return "0115";
            case "110":
              return "0110";
          }
          if (internal_size === 65536 || internal_size === 0) {
            if (external_size === 0) {
              return exclude_modded ? "????" : "0110-0M";
            } else if (external_size === 8388608) {
              return "0110";
            } else if (external_size === 8388608 - 196608) {
              return "0110";
            } else if (external_size === 16777216) {
              return exclude_modded ? "0110" : "0110-16M";
            } else {
              return "????";
            }
          } else if (internal_size === 1048576) {
            if (external_size === 0) {
              return "0100";
            } else if (external_size === 8388608) {
              return exclude_modded ? "0100" : "0100-8M";
            } else if (external_size === 16777216) {
              return exclude_modded ? "0100" : "0100-16M";
            } else {
              return "????";
            }
          } else {
            return "????";
          }
        }
        /**
         * Flash buffer to internal flash.
         *
         * @param   buffer      ArrayBuffer to flash.
         */
        async flashInternal(buffer) {
          this.device.startAddress = 134217728;
          await this.device.do_download(this.transferSize, buffer, true);
        }
        /**
         * Flash buffer to external flash.
         *
         * @param   buffer      ArrayBuffer to flash.
         */
        async flashExternal(buffer) {
          this.device.startAddress = 2415919104;
          await this.device.do_download(this.transferSize, buffer, false);
        }
        async __getDFUDescriptorProperties(device) {
          return device.readConfigurationDescriptor(0).then(
            (data) => {
              let configDesc = DFU.parseConfigurationDescriptor(data);
              let funcDesc = null;
              let configValue = device.settings.configuration.configurationValue;
              if (configDesc.bConfigurationValue === configValue) {
                for (let desc of configDesc.descriptors) {
                  if (desc.bDescriptorType === 33 && desc.hasOwnProperty("bcdDFUVersion")) {
                    funcDesc = desc;
                    break;
                  }
                }
              }
              if (funcDesc) {
                return {
                  WillDetach: (funcDesc.bmAttributes & 8) !== 0,
                  ManifestationTolerant: (funcDesc.bmAttributes & 4) !== 0,
                  CanUpload: (funcDesc.bmAttributes & 2) !== 0,
                  CanDnload: (funcDesc.bmAttributes & 1) !== 0,
                  TransferSize: funcDesc.wTransferSize,
                  DetachTimeOut: funcDesc.wDetachTimeOut,
                  DFUVersion: funcDesc.bcdDFUVersion
                };
              } else {
                return {};
              }
            },
            (error) => {
            }
          );
        }
        /**
         * Detect a numworks calculator.
         *
         * @param   successCallback     Callback in case of success.
         * @param   errorCallback       Callback in case of error.
         */
        async detect(successCallback, errorCallback) {
          var _this = this;
          await navigator.usb.requestDevice({ "filters": [{ "vendorId": 1155, "productId": 41617 }] }).then(
            async (selectedDevice) => {
              let interfaces = DFU.findDeviceDfuInterfaces(selectedDevice);
              await _this.__fixInterfaceNames(selectedDevice, interfaces);
              _this.device = await _this.__connect(new DFU.Device(selectedDevice, interfaces[0]));
              successCallback();
            }
          ).catch((error) => {
            errorCallback(error);
          });
        }
        /**
         * Connect to a WebDFU device.
         *
         * @param   device      The WebUSB device to connect to.
         */
        async __connect(device) {
          try {
            await device.open();
          } catch (error) {
            throw error;
          }
          let desc = {};
          try {
            desc = await this.__getDFUDescriptorProperties(device);
          } catch (error) {
            throw error;
          }
          if (desc && Object.keys(desc).length > 0) {
            device.properties = desc;
            this.transferSize = desc.TransferSize;
            if (desc.CanDnload) {
              this.manifestationTolerant = desc.ManifestationTolerant;
            }
            if ((desc.DFUVersion === 256 || desc.DFUVersion === 282) && device.settings.alternate.interfaceProtocol === 2) {
              device = new DFUse.Device(device.device_, device.settings);
              if (device.memoryInfo) {
                device.memoryInfo.segments.unshift({
                  start: 536870912,
                  sectorSize: 1024,
                  end: 537133056,
                  readable: true,
                  erasable: false,
                  writable: true
                });
                device.memoryInfo.segments.unshift({
                  start: 603979776,
                  sectorSize: 1024,
                  end: 604241920,
                  readable: true,
                  erasable: false,
                  writable: true
                });
              }
              const originalUpload = device.do_upload.bind(device);
              const originalDownload = device.do_download.bind(device);
              device.do_upload = async (...args) => {
                await this.__switchAltInterfaces();
                return originalUpload(...args);
              };
              device.do_download = async (...args) => {
                await this.__switchAltInterfaces();
                return originalDownload(...args);
              };
            }
          }
          device.logDebug = console.log;
          device.logInfo = console.info;
          device.logWarning = console.warn;
          device.logError = console.error;
          device.logProgress = console.log;
          return device;
        }
        async __switchAltInterfaces() {
          if (this.device.device_.configurations[0].interfaces[0].alternates.length > 1) {
            if (536870912 <= this.device.startAddress && this.device.startAddress <= 604307455) {
              await this.device.device_.selectAlternateInterface(this.device.intfNumber, 1);
            } else {
              await this.device.device_.selectAlternateInterface(this.device.intfNumber, 0);
            }
          }
        }
        __readFString(dv, index, len) {
          var out = "";
          for (var i = 0; i < len; i++) {
            var chr = dv.getUint8(index + i);
            if (chr === 0) {
              break;
            }
            out += String.fromCharCode(chr);
          }
          return out;
        }
        __parseKernelHeader(array) {
          var dv = new DataView(array);
          var data = {};
          const magiks = [4027433182, 4276994270];
          let currentAddress = 0;
          data["magik"] = dv.getUint32(currentAddress, false);
          currentAddress += 4;
          let magikFound = false;
          for (var i = 0; i < magiks.length; i++) {
            if (data["magik"] === magiks[i]) {
              magikFound = true;
              break;
            }
          }
          if (!magikFound) {
            data["magik"] = false;
            console.warn("No kernel magic");
            return data;
          }
          data["version"] = this.__readFString(dv, currentAddress, 8);
          currentAddress += 8;
          data["commit"] = this.__readFString(dv, currentAddress, 8);
          currentAddress += 8;
          if (dv.getUint32(currentAddress, false) !== data["magik"]) {
            console.warn("PlatformInfo is not valid, end magic is not present at the end of the Kernel header");
          }
          return data;
        }
        __parseCustomInfos(dv, startAddress) {
          let data = {};
          let currentAddress = startAddress;
          data["omega"] = {};
          data["omega"]["installed"] = dv.getUint32(currentAddress, false) === 3735928559;
          currentAddress += 4;
          if (data["omega"]["installed"]) {
            data["omega"]["version"] = this.__readFString(dv, currentAddress, 16);
            currentAddress += 16;
            data["omega"]["user"] = this.__readFString(dv, currentAddress, 16);
            currentAddress += 16;
            if (dv.getUint32(currentAddress, false) !== 3735928559) {
              console.warn("Omega Magic not present at end");
            }
            currentAddress += 4;
          }
          data["upsilon"] = {};
          data["upsilon"]["installed"] = dv.getUint32(currentAddress, false) === 1769173077;
          currentAddress += 4;
          if (data["upsilon"]["installed"]) {
            data["upsilon"]["version"] = this.__readFString(dv, currentAddress, 16);
            currentAddress += 16;
            data["upsilon"]["osType"] = dv.getUint32(currentAddress, false);
            currentAddress += 4;
            if (data["upsilon"]["osType"] == 2020704889) {
              data["upsilon"]["official"] = true;
            } else {
              data["upsilon"]["official"] = false;
            }
            if (dv.getUint32(currentAddress, false) !== 1769173077) {
              console.warn("Upsilon Magic not present at end");
            }
            currentAddress += 4;
          }
          return data;
        }
        __parseUserlandHeader(array) {
          var dv = new DataView(array);
          var data = {};
          const magiks = [4027433182, 4276994270];
          let currentAddress = 0;
          data["magik"] = dv.getUint32(currentAddress, false);
          currentAddress += 4;
          let magikFound = false;
          for (var i = 0; i < magiks.length; i++) {
            if (data["magik"] === magiks[i]) {
              magikFound = true;
              break;
            }
          }
          if (!magikFound) {
            data["magik"] = false;
            console.warn("No userland magic");
            return data;
          }
          data["version"] = this.__readFString(dv, currentAddress, 8);
          currentAddress += 8;
          data["storage"] = {};
          data["storage"]["address"] = dv.getUint32(currentAddress, true);
          currentAddress += 4;
          data["storage"]["size"] = dv.getUint32(currentAddress, true);
          currentAddress += 4;
          data["external"] = {};
          data["external"]["flashStart"] = dv.getUint32(currentAddress, true);
          currentAddress += 4;
          data["external"]["flashEnd"] = dv.getUint32(currentAddress, true);
          currentAddress += 4;
          data["external"]["flashSize"] = data["external"]["flashEnd"] - data["external"]["flashStart"];
          data["external"]["ramStart"] = dv.getUint32(currentAddress, true);
          currentAddress += 4;
          data["external"]["ramEnd"] = dv.getUint32(currentAddress, true);
          currentAddress += 4;
          data["external"]["ramSize"] = data["external"]["ramEnd"] - data["external"]["ramStart"];
          if (dv.getUint32(currentAddress, false) !== data["magik"]) {
            if (data["version"] < "22.0.0") {
              console.warn("PlatformInfo is not valid, end magic is not present at the end of the Userland info for Epsilon 21, using Epsilon 22 struct");
            }
            data["epsilon"] = {};
            data["epsilon"]["usernameStart"] = dv.getUint32(currentAddress, true);
            currentAddress += 4;
            data["epsilon"]["usernameEnd"] = dv.getUint32(currentAddress, true);
            currentAddress += 4;
            data["epsilon"]["usernameSize"] = data["epsilon"]["usernameEnd"] - data["epsilon"]["usernameStart"];
          }
          if (dv.getUint32(currentAddress, false) !== data["magik"]) {
            console.warn("PlatformInfo is not valid, end magic is not present at the end of the Kernel header");
          }
          currentAddress += 4;
          data = { ...data, ...this.__parseCustomInfos(dv, currentAddress) };
          return data;
        }
        async __parsePlatformInfo(array) {
          var dv = new DataView(array);
          var data = {};
          const magiks = [4027433182, 4276994270];
          data["magik"] = dv.getUint32(0, false);
          let magikFound = false;
          for (var i = 0; i < magiks.length; i++) {
            if (data["magik"] === magiks[i]) {
              magikFound = true;
              break;
            }
          }
          if (!magikFound) {
            data["magik"] = false;
          }
          if (data["magik"]) {
            data["oldplatform"] = !(dv.getUint32(28, false) === data["magik"]);
            data["username"] = "";
            data["omega"] = {};
            if (data["oldplatform"]) {
              data["omega"]["installed"] = dv.getUint32(28 + 8, false) === data["magik"] || dv.getUint32(28 + 16, false) === 3735928559 || dv.getUint32(28 + 32, false) === 3735928559;
              if (data["omega"]["installed"]) {
                data["omega"]["version"] = this.__readFString(dv, 12, 16);
                data["omega"]["user"] = "";
              }
              data["version"] = this.__readFString(dv, 4, 8);
              var offset = 0;
              if (dv.getUint32(28 + 8, false) === data["magik"]) {
                offset = 8;
              } else if (dv.getUint32(28 + 16, false) === data["magik"]) {
                offset = 16;
              } else if (dv.getUint32(28 + 32, false) === data["magik"]) {
                offset = 32;
              }
              data["commit"] = this.__readFString(dv, 12 + offset, 8);
              data["storage"] = {};
              data["storage"]["address"] = dv.getUint32(20 + offset, true);
              data["storage"]["size"] = dv.getUint32(24 + offset, true);
            } else {
              data["version"] = this.__readFString(dv, 4, 8);
              data["storage"] = {};
              data["commit"] = this.__readFString(dv, 12, 8);
              data["storage"]["address"] = dv.getUint32(20, true);
              data["storage"]["size"] = dv.getUint32(24, true);
              data = { ...data, ...this.__parseCustomInfos(dv, 32) };
            }
          } else {
            data["omega"] = false;
          }
          return data;
        }
        __parseSlotInfo(array) {
          var dv = new DataView(array);
          let data = {};
          data["slot"] = {};
          const magik = 3134975727;
          data["slot"]["magik"] = dv.getUint32(0, false) == magik || (dv.getUint32(0, false) & 16777215) == (magik & 16777215);
          if (data["slot"]["magik"]) {
            if (dv.getUint32(12, false) !== magik) {
              console.warn("SlotInfo is not valid, end magic is not present at the end of the slot info");
            }
            data["slot"]["kernelHeader"] = dv.getUint32(4, true);
            data["slot"]["userlandHeader"] = dv.getUint32(8, true);
            const slotList = {
              2415919104: "A",
              2420113408: "B",
              2417491968: "Khi"
            };
            let slotStart = data["slot"]["kernelHeader"] - 8;
            data["slot"]["name"] = slotList[slotStart];
            if (data["slot"]["name"] == void 0) {
              console.warn("Slot name is not valid, the kernel header is not in the list");
            }
          }
          return data;
        }
        /**
         * Get the platforminfo section of the calculator.
         *
         * @return  an object representing the platforminfo.
         */
        async getPlatformInfo() {
          let model = this.getModel();
          let data = {};
          this.device.startAddress = model == "0120" ? 603979776 : 536870912;
          let blob = await this.device.do_upload(this.transferSize, 100);
          let slotInfo = this.__parseSlotInfo(await blob.arrayBuffer());
          if (slotInfo["slot"]["magik"]) {
            this.device.startAddress = slotInfo["slot"]["userlandHeader"];
            blob = await this.device.do_upload(this.transferSize, 296);
            data = await this.__parseUserlandHeader(await blob.arrayBuffer());
            data["mode"] = "bootloader";
            data["oldplatform"] = false;
            this.device.startAddress = slotInfo["slot"]["kernelHeader"];
            blob = await this.device.do_upload(this.transferSize, 100);
            let data_kernel = await this.__parseKernelHeader(await blob.arrayBuffer());
            data = { ...data, ...data_kernel };
          } else if (!data["magik"]) {
            this.device.startAddress = 134218180;
            const blob2 = await this.device.do_upload(this.transferSize, 296);
            data = await this.__parsePlatformInfo(await blob2.arrayBuffer());
            data["mode"] = "legacy";
            return data;
          }
          data["slot"] = slotInfo["slot"];
          return data;
        }
        async __autoConnectDevice(device) {
          let interfaces = DFU.findDeviceDfuInterfaces(device.device_);
          await this.__fixInterfaceNames(device.device_, interfaces);
          device = await this.__connect(new DFU.Device(device.device_, interfaces[0]));
          return device;
        }
        /**
         * Autoconnect a numworks calculator
         *
         * @param   serial      Serial number. If ommited, any will work.
         */
        autoConnect(callback, serial) {
          var _this = this;
          var vid = 1155, pid = 41617;
          DFU.findAllDfuInterfaces().then(async (dfu_devices) => {
            let matching_devices = _this.__findMatchingDevices(vid, pid, serial, dfu_devices);
            if (matching_devices.length !== 0) {
              this.stopAutoConnect();
              this.device = await this.__autoConnectDevice(matching_devices[0]);
              await callback();
            }
          });
          this.autoconnectId = setTimeout(this.autoConnect.bind(this, callback, serial), AUTOCONNECT_DELAY);
        }
        /**
         * Stop autoconnection.
         */
        stopAutoConnect() {
          if (this.autoconnectId === null) return;
          clearTimeout(this.autoconnectId);
          this.autoconnectId = null;
        }
        async __fixInterfaceNames(device_, interfaces) {
          if (interfaces.some((intf) => intf.name === null)) {
            let tempDevice = new DFU.Device(device_, interfaces[0]);
            await tempDevice.device_.open();
            let mapping = await tempDevice.readInterfaceNames();
            await tempDevice.close();
            for (let intf of interfaces) {
              if (intf.name === null) {
                let configIndex = intf.configuration.configurationValue;
                let intfNumber = intf["interface"].interfaceNumber;
                let alt = intf.alternate.alternateSetting;
                intf.name = mapping[configIndex][intfNumber][alt];
              }
            }
          }
        }
        __findMatchingDevices(vid, pid, serial, dfu_devices) {
          let matching_devices = [];
          for (let dfu_device of dfu_devices) {
            if (serial) {
              if (dfu_device.device_.serialNumber === serial) {
                matching_devices.push(dfu_device);
              }
            } else {
              if (!pid && vid > 0 && dfu_device.device_.vendorId === vid || !vid && pid > 0 && dfu_device.device_.productId === pid || vid > 0 && pid > 0 && dfu_device.device_.vendorId === vid && dfu_device.device_.productId === pid) {
                matching_devices.push(dfu_device);
              }
            }
          }
          return matching_devices;
        }
        /**
         * Get storage from the calculator.
         *
         * @param   address     Storage address
         * @param   size        Storage size.
         * @param   version     Calculator version
         *
         * @return  The storage, as a Blob.
         */
        async __retrieveStorage(address, size, version) {
          this.device.startAddress = address;
          let data = await this.device.do_upload(this.transferSize, size + 8);
          return data;
        }
        /**
         * Flash storage to the calculator.
         *
         * @param   address     Storage address
         * @param   data        Storage data.
         * @param   version     Calculator version
         */
        async __flashStorage(address, data, version) {
          this.device.startAddress = address;
          await this.device.do_download(this.transferSize, data, false);
        }
        /**
         * Install new storage in calculator
         *
         * @param   storage     Storage class, representing the storage.
         * @param   callback    Callback to be called when done.
         *
         * @throw   Error       If storage is too big.
         */
        async installStorage(storage, callback) {
          let pinfo = await this.getPlatformInfo();
          let storage_blob = await storage.encodeStorage(pinfo["storage"]["size"]);
          await this.__flashStorage(pinfo["storage"]["address"], await storage_blob.arrayBuffer(), pinfo["version"]);
          callback();
        }
        /**
         * Get and parse storage on the calculator.
         *
         * @return  Storage class describing the storage of the calculator.
         */
        async backupStorage() {
          let pinfo = await this.getPlatformInfo();
          let storage_blob = await this.__retrieveStorage(pinfo["storage"]["address"], pinfo["storage"]["size"], pinfo["version"]);
          let storage = new _Numworks.Storage();
          await storage.parseStorage(storage_blob);
          return storage;
        }
        /**
         * Crash the calculator by reading at a forbidden address
         *
         * @returns Boolean, True if the calculator crashed successfully
         */
        async crash() {
          this.device.startAddress = 3735928559;
          try {
            const blob = await this.device.do_upload(this.transferSize, 296);
            return false;
          } catch {
            return true;
          }
        }
        onUnexpectedDisconnect(event, callback) {
          if (this.device !== null && this.device.device_ !== null) {
            if (this.device.device_ === event.device) {
              this.device.disconnected = true;
              callback(event);
              this.device = null;
            }
          }
        }
      };
      Numworks.Recovery = Recovery;
      Numworks.Storage = Storage;
      module.exports = Numworks;
    }
  });

  // index.js
  var require_index = __commonJS({
    "index.js"(exports, module) {
      var Numworks = require_Numworks();
      module.exports = Numworks;
    }
  });
  return require_index();
})();
/**
 * Class to parse and reconstruct the numworks' internal storage.
 * Only parses python scripts for now, ditches the rest.
 * @TODO parse other things.
 *
 * @author Maxime "M4x1m3" FRIESS
 * @license MIT
 */
/**
 * Class handling communication with a Numworks
 * calculator in Recovery Mode using WebUSB and the WebDFU lib.
 *
 * @author Maxime "M4x1m3" FRIESS
 * @license MIT
 */
/**
 * Class handling communication with a Numworks
 * calculator using WebUSB and the WebDFU lib.
 *
 * @author Maxime "M4x1m3" FRIESS
 * @license MIT
 */
