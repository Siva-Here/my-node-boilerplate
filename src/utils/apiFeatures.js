/**
 * Advanced API Features Utility
 * Professional query building with comprehensive filtering, sorting, and pagination
 */
class ApiFeatures {
  constructor(query, queryString) {
    this.query = query;
    this.queryString = queryString;
    this.aggregationPipeline = [];
  }

  /**
   * Advanced filtering with operators
   */
  filter() {
    const queryObj = { ...this.queryString };
    const excludedFields = ['page', 'sort', 'limit', 'fields', 'search', 'populate'];
    excludedFields.forEach((el) => delete queryObj[el]);

    // Handle advanced filtering operators
    let queryStr = JSON.stringify(queryObj);
    queryStr = queryStr.replace(/\b(gte|gt|lte|lt|ne|in|nin|regex|exists)\b/g, (match) => `$${match}`);

    const parsedQuery = JSON.parse(queryStr);

    // Handle date range filtering
    Object.keys(parsedQuery).forEach((key) => {
      if (typeof parsedQuery[key] === 'object' && parsedQuery[key] !== null) {
        // Convert date strings to Date objects
        Object.keys(parsedQuery[key]).forEach((operator) => {
          if (operator.startsWith('$') && typeof parsedQuery[key][operator] === 'string') {
            const dateValue = new Date(parsedQuery[key][operator]);
            if (!isNaN(dateValue.getTime()) && parsedQuery[key][operator].match(/^\d{4}-\d{2}-\d{2}/)) {
              parsedQuery[key][operator] = dateValue;
            }
          }
        });
      }
    });

    this.query = this.query.find(parsedQuery);
    return this;
  }

  /**
   * Advanced search with multiple fields and fuzzy matching
   */
  search() {
    if (this.queryString.search) {
      const searchTerm = this.queryString.search;
      const searchRegex = new RegExp(searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');

      // Default search fields - can be customized per model
      const searchFields = this.queryString.searchFields 
        ? this.queryString.searchFields.split(',')
        : ['title', 'name', 'description', 'content', 'tags'];

      const searchConditions = searchFields.map(field => ({
        [field]: { $regex: searchRegex }
      }));

      // Add text search if available
      if (this.queryString.useTextSearch === 'true') {
        searchConditions.push({
          $text: { $search: searchTerm }
        });
      }

      this.query = this.query.find({
        $or: searchConditions
      });
    }

    return this;
  }

  /**
   * Advanced sorting with multiple fields
   */
  sort() {
    if (this.queryString.sort) {
      const sortBy = this.queryString.sort.split(',').join(' ');
      this.query = this.query.sort(sortBy);
    } else {
      // Default sort by creation date (newest first)
      this.query = this.query.sort('-createdAt');
    }

    return this;
  }

  /**
   * Field selection with exclusion support
   */
  limitFields() {
    if (this.queryString.fields) {
      const fields = this.queryString.fields.split(',').join(' ');
      this.query = this.query.select(fields);
    } else {
      // Exclude version field by default
      this.query = this.query.select('-__v');
    }

    return this;
  }

  /**
   * Population of referenced documents
   */
  populate() {
    if (this.queryString.populate) {
      const populateFields = this.queryString.populate.split(',');
      
      populateFields.forEach(field => {
        // Support nested population: user.profile,comments.author
        if (field.includes('.')) {
          const [mainField, nestedField] = field.split('.');
          this.query = this.query.populate({
            path: mainField,
            populate: { path: nestedField }
          });
        } else {
          this.query = this.query.populate(field);
        }
      });
    }

    return this;
  }

  /**
   * Advanced pagination with cursor support
   */
  paginate() {
    const page = Math.max(1, parseInt(this.queryString.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(this.queryString.limit, 10) || 10));
    const skip = (page - 1) * limit;

    // Cursor-based pagination support
    if (this.queryString.cursor) {
      try {
        const cursor = JSON.parse(Buffer.from(this.queryString.cursor, 'base64').toString());
        this.query = this.query.find({
          _id: { $gt: cursor.id }
        });
      } catch (error) {
        // Invalid cursor, fall back to offset pagination
      }
    }

    this.query = this.query.skip(skip).limit(limit);

    this.pagination = {
      page,
      limit,
      skip,
    };

    return this;
  }

  /**
   * Date range filtering
   */
  dateRange(field = 'createdAt') {
    const { startDate, endDate } = this.queryString;

    if (startDate || endDate) {
      const dateFilter = {};

      if (startDate) {
        dateFilter.$gte = new Date(startDate);
      }

      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999); // End of day
        dateFilter.$lte = end;
      }

      this.query = this.query.find({ [field]: dateFilter });
    }

    return this;
  }

  /**
   * Geospatial queries
   */
  near(locationField = 'location') {
    const { lat, lng, radius, unit = 'km' } = this.queryString;

    if (lat && lng) {
      const radiusInRadians = unit === 'mi' 
        ? radius / 3963.2 
        : radius / 6378.1;

      this.query = this.query.find({
        [locationField]: {
          $geoWithin: {
            $centerSphere: [[lng, lat], radiusInRadians]
          }
        }
      });
    }

    return this;
  }

  /**
   * Aggregation pipeline support
   */
  aggregate() {
    if (this.aggregationPipeline.length > 0) {
      this.query = this.query.aggregate(this.aggregationPipeline);
    }
    return this;
  }

  /**
   * Add aggregation stage
   */
  addAggregationStage(stage) {
    this.aggregationPipeline.push(stage);
    return this;
  }

  /**
   * Execute query and return results
   */
  async execute() {
    const data = await this.query;
    return {
      data,
      pagination: this.pagination,
    };
  }

  /**
   * Execute query with total count
   */
  async executeWithCount() {
    // Clone the query for counting (without pagination)
    const countQuery = this.query.model.find(this.query.getQuery());
    
    // Execute both queries in parallel
    const [data, total] = await Promise.all([
      this.query,
      countQuery.countDocuments(),
    ]);

    return {
      data,
      pagination: {
        ...this.pagination,
        total,
      },
    };
  }

  /**
   * Execute aggregation with facet for count
   */
  async executeAggregationWithCount() {
    if (this.aggregationPipeline.length === 0) {
      return this.executeWithCount();
    }

    const pipeline = [
      ...this.aggregationPipeline,
      {
        $facet: {
          data: [
            { $skip: this.pagination?.skip || 0 },
            { $limit: this.pagination?.limit || 10 }
          ],
          count: [
            { $count: 'total' }
          ]
        }
      }
    ];

    const [result] = await this.query.aggregate(pipeline);
    const data = result.data;
    const total = result.count[0]?.total || 0;

    return {
      data,
      pagination: {
        ...this.pagination,
        total,
      },
    };
  }

  /**
   * Get distinct values for a field
   */
  async distinct(field) {
    return this.query.distinct(field);
  }

  /**
   * Get statistics for numeric fields
   */
  async getStats(field) {
    const stats = await this.query.aggregate([
      {
        $group: {
          _id: null,
          count: { $sum: 1 },
          min: { $min: `$${field}` },
          max: { $max: `$${field}` },
          avg: { $avg: `$${field}` },
          sum: { $sum: `$${field}` }
        }
      }
    ]);

    return stats[0] || {
      count: 0,
      min: null,
      max: null,
      avg: null,
      sum: null
    };
  }

  /**
   * Generate cursor for cursor-based pagination
   */
  static generateCursor(document) {
    const cursor = {
      id: document._id,
      timestamp: document.createdAt || new Date()
    };
    return Buffer.from(JSON.stringify(cursor)).toString('base64');
  }
}

module.exports = ApiFeatures;