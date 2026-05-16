const AWS = require('aws-sdk');

const s3 = new AWS.S3();
const dynamodb = new AWS.DynamoDB.DocumentClient();

exports.handler = async (event) => {
    try {
        // Parse incoming data
        const body = event.body ? JSON.parse(event.body) : {};

        const datasetId = Date.now().toString();
        const data = body.data || "sample data";

        // S3 upload
        const s3Params = {
            Bucket: "datalake-raw-krishna",
            Key: `raw/${datasetId}.json`,
            Body: JSON.stringify({
                datasetId,
                data,
                timestamp: new Date().toISOString()
            }),
            ContentType: "application/json"
        };

        await s3.putObject(s3Params).promise();

        // DynamoDB insert
        const dbParams = {
            TableName: "datalake-metadata",
            Item: {
                dataset_id: datasetId,
                s3_path: s3Params.Key,
                created_at: new Date().toISOString()
            }
        };

        await dynamodb.put(dbParams).promise();

        return {
            statusCode: 200,
            body: JSON.stringify({
                message: "Data stored successfully",
                datasetId
            })
        };

    } catch (error) {
        console.error(error);

        return {
            statusCode: 500,
            body: JSON.stringify({
                error: "Failed to process data"
            })
        };
    }
};