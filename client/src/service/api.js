import axios from 'axios';

import { API_NOTIFICATION_MESSAGES, SERVICE_URLS } from '../constants/config.js';
import { getAccessToken } from '../utils/common-utils.js';

const API_URL = 'http://localhost:8000';
const axiosInstance = axios.create({
    baseURL: API_URL,
    timeout: 10000,
    // do not force JSON content-type globally so FormData uploads can set multipart automatically
    headers: {}
})

axiosInstance.interceptors.request.use(
    function (config){
        return config;
    },
    function(error){
        return Promise.reject(error);
    }
)

axiosInstance.interceptors.response.use(
    function(response){
        // stop global loader here
        return processResponse(response);
    },
    function(error){
        //stop global loader here
        // resolve with a normalized error object so callers using `await` receive a value
        // rather than a thrown raw object (which caused the React overlay "[object Object]")
        return Promise.resolve(processError(error));
    }
)

const processResponse = (response) => {
    // treat any 2xx as success (server returns 201 on signup)
    if (response && response.status >= 200 && response.status < 300) {
        return { isSuccess: true, data: response.data };
    } else {
        return {
            isFailure: true,
            status: response?.status,
            msg: response?.data?.message || response?.statusText,
            code: response?.data?.code || ""
        };
    }
}

const processError = (error) => {
    if (error.response) {
        console.error('Error in response: ', error.toJSON());

        return {
            isError: true,
            msg: API_NOTIFICATION_MESSAGES.responseFailure,
            code: error.response.status
        }

    } else if (error.request) {
        console.error('Error in request: ', error.toJSON());
        return {
            isError: true,
            msg: API_NOTIFICATION_MESSAGES.requestFailure,
            code: ""
        }
    } else {
        console.error('Error in network: ', error.toJSON ? error.toJSON() : error);
        return {
            isError: true,
            msg: API_NOTIFICATION_MESSAGES.networkError,
            code: ""
        }
    }
}

const API = {};

for (const [key, value] of Object.entries(SERVICE_URLS)){
    API[key] = (body, showUploadProgress, showDownloadProgress) =>
        axiosInstance({
            method: value.method,
            url: value.url,
            data: body,
            headers: {
                authorization: getAccessToken(),
                'Content-Type': body instanceof FormData
                ? 'multipart/form-data'
                : 'application/json'
            },
            // set appropriate header when sending FormData
            // headers: body instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : { 'Content-Type': 'application/json' },

            responseType: value.responseType,
            onUploadProgress: function(progresEvent){
                if(showUploadProgress && progresEvent && progresEvent.total){
                    let percentageCompleted = Math.round((progresEvent.loaded * 100) / progresEvent.total)
                    showUploadProgress(percentageCompleted)
                }
            },
            onDownloadProgress: function(progresEvent){
                if(showDownloadProgress && progresEvent && progresEvent.total){
                    let percentageCompleted = Math.round((progresEvent.loaded * 100) / progresEvent.total)
                    showDownloadProgress(percentageCompleted)
                }
            }

        })
}

export { API };
